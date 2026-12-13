
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("discount-form");

  if (!form) return;

  const priceInput = document.getElementById("original-price");
  const discountInput = document.getElementById("discount-percent");
  const resultBox = document.getElementById("discount-result");
  const errorMessage = document.getElementById("discount-error");
  const exampleButton = document.getElementById("discount-example");

  const finalPriceElement = document.getElementById("final-price");
  const originalElement = document.getElementById("result-original");
  const discountElement = document.getElementById("result-discount");
  const savedElement = document.getElementById("money-saved");
  const copyButton = document.getElementById("copy-discount-result");

  const euro = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
  });

  let resultText = "";

  function clearResult() {
    resultBox.hidden = true;
    errorMessage.hidden = true;
    resultText = "";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearResult();

    const price = Number(priceInput.value);
    const discount = Number(discountInput.value);
    const priceCents = Math.round(price * 100);

    if (
      priceInput.value.trim() === "" ||
      discountInput.value.trim() === "" ||
      !Number.isFinite(price) ||
      !Number.isFinite(discount) ||
      !Number.isSafeInteger(priceCents) ||
      price < 0 ||
      discount < 0 ||
      discount > 100
    ) {
      errorMessage.textContent = "Introduce un precio válido y un descuento entre 0 y 100.";
      errorMessage.hidden = false;
      return;
    }

    // Redondear el ahorro al céntimo y restarlo del precio original.
    const discountUnits = BigInt(Math.round(discount * 100));
    const savedCents = Number((BigInt(priceCents) * discountUnits + 5000n) / 10000n);
    const saved = savedCents / 100;
    const finalPrice = (priceCents - savedCents) / 100;

    finalPriceElement.textContent = euro.format(finalPrice);
    originalElement.textContent = euro.format(price);
    discountElement.textContent = `${discount.toLocaleString("es-ES")}%`;
    savedElement.textContent = euro.format(saved);

    resultText = [
      "Resultado de la calculadora de descuentos",
      `Precio original: ${euro.format(price)}`,
      `Descuento: ${discount}%`,
      `Dinero ahorrado: ${euro.format(saved)}`,
      `Precio final: ${euro.format(finalPrice)}`
    ].join("\n");

    resultBox.hidden = false;
  });

  form.addEventListener("input", clearResult);
  form.addEventListener("reset", clearResult);
  form.addEventListener("invalid", clearResult, true);

  exampleButton.addEventListener("click", () => {
    priceInput.value = "80";
    discountInput.value = "25";
    form.requestSubmit();
  });

  copyButton.addEventListener("click", async () => {
    if (!resultText) return;

    try {
      await navigator.clipboard.writeText(resultText);
      copyButton.textContent = "¡Copiado!";
      setTimeout(() => {
        copyButton.textContent = "Copiar resultado";
      }, 1800);
    } catch {
      alert("No se ha podido copiar el resultado.");
    }
  });
});

document.addEventListener("DOMContentLoaded", ()=>{
 const form=document.getElementById("offer-form");if(!form)return;const result=document.getElementById("offer-result");const get=id=>document.getElementById(id);const fmt=new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"});
 function total(k){const price=BigInt(Math.round(Number(get("offer-"+k+"-price").value)*100));const discount=BigInt(Math.round(Number(get("offer-"+k+"-discount").value)*100));const shipping=BigInt(Math.round(Number(get("offer-"+k+"-shipping").value)*100));return price-(price*discount+5000n)/10000n+shipping;}
 form.addEventListener("submit",e=>{e.preventDefault();if(!form.reportValidity())return;const a=total("a"),b=total("b");const diff=a>b?a-b:b-a;get("offer-a-total").textContent=fmt.format(Number(a)/100);get("offer-b-total").textContent=fmt.format(Number(b)/100);get("offer-difference").textContent=fmt.format(Number(diff)/100);get("offer-verdict").textContent=a===b?"Las dos ofertas cuestan lo mismo.":"La oferta "+(a<b?"A":"B")+" sale más barata.";result.hidden=false;});
 ["input","reset","invalid"].forEach(e=>form.addEventListener(e,()=>result.hidden=true,true));
});

document.addEventListener("DOMContentLoaded",()=>{
 const form=document.getElementById("stack-form");if(!form)return;
 const get=id=>document.getElementById(id),result=get("stack-result"),fmt=new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}),percent=new Intl.NumberFormat("es-ES",{style:"percent",maximumFractionDigits:2});
 const units=id=>BigInt(Math.round(Number(get(id).value)*100));
 const discounted=(value,rate)=>value-(value*rate+5000n)/10000n;
 form.addEventListener("submit",e=>{e.preventDefault();if(!form.reportValidity())return;
 const base=units("stack-price"),first=discounted(base,units("stack-first")),total=discounted(first,units("stack-second")),saved=base-total;
 get("stack-intermediate").textContent=fmt.format(Number(first)/100);get("stack-total").textContent=fmt.format(Number(total)/100);get("stack-saved").textContent=fmt.format(Number(saved)/100);
 get("stack-effective").textContent=base===0n?"No aplicable":percent.format(Number(saved)/Number(base));result.hidden=false;
 });
 for(const event of ["input","reset","invalid"])form.addEventListener(event,()=>result.hidden=true,true);
});
