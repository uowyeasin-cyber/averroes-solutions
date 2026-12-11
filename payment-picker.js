class PaymentPicker extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild) return;
    const el = (tag,text) => Object.assign(document.createElement(tag), {textContent:text||""});
    const panel = el("details"), summary = el("summary","Payment"), body = el("div");
    const input = el("input");
    input.type = "hidden"; input.name = "pay";
    this.append(panel,input); panel.append(summary,body);
    let loaded = false;
    function select(parent,title,values,onChange) {
      const field=el("fieldset"), legend=el("legend",title), grid=el("div");
      grid.className="pay-choices";field.append(legend,grid);parent.append(field);
      for(const value of values){
        const button=el("button",value);button.type="button";button.setAttribute("aria-pressed","false");
        button.onclick=()=>{for(const sibling of grid.children)sibling.setAttribute("aria-pressed",String(sibling===button));onChange(value);};
        grid.append(button);
      }
    }
    async function load() {
      if (!panel.open || loaded) return;
      loaded = true; body.textContent = "Loading payment options…";
      try {
        const response = await fetch("/api/order?a=payment-options",{cache:"no-store"});
        if (!response.ok) throw Error();
        const data = await response.json();
        const options=data.options.filter(o=>o.number || o.qr || o.hosted);
        body.replaceChildren();
        const methods = el("div");
        select(body,"Payment method",[...new Set(options.map(o=>o.group))],group=>{
          methods.replaceChildren(); input.value="";
          if (!group) return;
          const choices=options.filter(o=>o.group===group), info=el("div");
          function show(name) {
            info.replaceChildren(); input.value="";
            const o=choices.find(item=>item.name===name); if (!o) return;
            const modes=[];
            if(o.number) modes.push(group==="Bank transfer"?"Bank account":"Account number");
            if(o.qr) modes.push("QR code");
            if(!modes.length) {
              const pending = ["Card","PayPal","Bank transfer","Wallet","bKash"].includes(group) && !o.hosted;
              info.append(el("p",pending?"Setup pending. Choose another payment method.":o.hosted?"Your confirmed invoice will include a secure checkout link.":o.note));
              if(!pending) input.value=name;
              return;
            }
            input.value=name;
            if(input.closest("form")){info.append(el("p","Selected: "+name+". Check your invoice for the amount and recipient."));return;}
            const result=el("div");
            function detail(mode) {
              result.replaceChildren(); if(!mode)return;
              result.append(el("p",o.currency+" · "+name));
              if(mode==="QR code") {
                const img=el("img"); img.src=o.qr; img.alt=name+" payment QR"; result.append(img);
              } else {
                result.append(el("strong",o.number),el("p",o.recipient));
                (o.details||[]).forEach(line=>result.append(el("div",line)));
              }
            }
            if(modes.length>1) select(info,"Payment details",modes,detail);
            else detail(modes[0]);
            info.append(result);
          }
          if(choices.length>1 || group==="Bank transfer") select(methods,group==="Bank transfer"?"Bank":"Provider",choices.map(o=>o.name),show);
          else show(choices[0].name);
          methods.append(info);
        });
        body.append(methods);
        if(!options.length) body.append(el("p","Contact us for payment instructions."));
      } catch {
        loaded=false; body.textContent="Could not load payment options. ";
        const retry=el("button","Try again"); retry.type="button"; retry.onclick=load; body.append(retry);
      }
    }
    panel.ontoggle=load;
    if(this.hasAttribute("checkout"))panel.open=true;
    const reveal=()=>{if(this.id==="payment" && location.hash==="#payment") panel.open=true;};
    if(this.id==="payment") {addEventListener("hashchange",reveal);reveal();}
  }
}
customElements.define("payment-picker",PaymentPicker);
