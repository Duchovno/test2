document.addEventListener("DOMContentLoaded", () => {

  // === ZOBRAZENÍ DATA Z LOCAL STORAGE ===
  const summary = document.getElementById("order-summary");
  const orderRaw = localStorage.getItem("orderData");

  if (!orderRaw) {
    summary.innerHTML = "<p>Žádná objednávka nebyla nalezena. Prosím vrať se a vyber službu.</p>";
  } else {
    const order = JSON.parse(orderRaw);

    // Otázky
    let questionsHtml = "";
    if (order.questions && order.questions.length > 0) {
      questionsHtml = "<div class='order-questions'>";
      order.questions.forEach((q, i) => {
        questionsHtml += `<p><strong>Otázka ${i + 1}:</strong> ${q}</p>`;
      });
      questionsHtml += "</div>";
    }

    // Osobní údaje
    let personalInfoHtml = "<div class='order-personal'>";
    if (order.customerName) personalInfoHtml += `<p><strong>Jméno:</strong> ${order.customerName}</p>`;
    if (order.placeOfBirth) personalInfoHtml += `<p><strong>Místo narození:</strong> ${order.placeOfBirth}</p>`;
    if (order.dateOfBirthUni) personalInfoHtml += `<p><strong>Datum narození:</strong> ${order.dateOfBirthUni}</p>`;
    if (order.dateOfBirthWoman) personalInfoHtml += `<p><strong>Datum narození:</strong> ${order.dateOfBirthWoman}</p>`;
    if (order.dateOfBirthMan) personalInfoHtml += `<p><strong>Datum narození partnera:</strong> ${order.dateOfBirthMan}</p>`;
    if (order.timeOfBirth) personalInfoHtml += `<p><strong>Tvůj čas narození:</strong> ${order.timeOfBirth}</p>`;

    if (order.messages) {
      if (order.messages.angel) personalInfoHtml += `<p><strong>Zpráva andělům:</strong> ${order.messages.angel}</p>`;
      if (order.messages.love) personalInfoHtml += `<p><strong>Situace v lásce:</strong> ${order.messages.love}</p>`;
      if (order.messages.money) personalInfoHtml += `<p><strong>Popis pro Bohatství:</strong> ${order.messages.money}</p>`;
    }

    personalInfoHtml += "</div>";

    summary.innerHTML = `
      <p><strong>Služba:</strong> ${order.vykladType || "-"}</p>
      ${questionsHtml}
      ${personalInfoHtml}
      <p><strong>Cena:</strong> ${order.price || "-"}</p>
    `;
  }

  // === EMAILJS ODESÍLÁNÍ ===
  const finalForm = document.getElementById("final-order-form");
  const orderSummary = JSON.parse(localStorage.getItem("orderData")) || {};

  finalForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const billingName = document.getElementById("billing-name").value.trim();
    const email = document.getElementById("email").value.trim();
    const street = document.getElementById("street").value.trim();
    const zip = document.getElementById("zip").value.trim();
    const city = document.getElementById("city").value.trim();

    // === sestavení userInputs pouze s vyplněnými údaji ===
    let userInputs = "";
    if(orderSummary.customerName) userInputs += `Jméno: ${orderSummary.customerName}\n`;
    if(orderSummary.dateOfBirthUni) userInputs += `Datum narození: ${orderSummary.dateOfBirthUni}\n`;
    if(orderSummary.dateOfBirthWoman) userInputs += `Datum narození: ${orderSummary.dateOfBirthWoman}\n`;
    if(orderSummary.timeOfBirth) userInputs += `Tvůj čas narození: ${orderSummary.timeOfBirth}\n`;
    if(orderSummary.placeOfBirth) userInputs += `Místo narození: ${orderSummary.placeOfBirth}\n`;
    if(orderSummary.questions?.length) userInputs += `Otázky: ${orderSummary.questions.join(", ")}\n`;
    if(orderSummary.messages?.angel) userInputs += `Zpráva andělům: ${orderSummary.messages.angel}\n`;
    if(orderSummary.messages?.love) userInputs += `Situace v lásce: ${orderSummary.messages.love}\n`;
    if(orderSummary.messages?.money) userInputs += `Popis pro Bohatství: ${orderSummary.messages.money}\n`;
    

    const templateParams = {
      billingName: billingName,       // pro {{billingName}}
      customer_email: email, 
      serviceName: orderSummary.vykladType || "-",
      price: orderSummary.price || "-",
      userInputs: userInputs
    };

    // Odeslání na vlastní email (interní)
    emailjs.send('service_0zno8xf', 'template_s62v8c6', templateParams)
      .then(() => console.log('Email s objednávkou odeslán na tvůj email'))
      .catch(err => console.error('Chyba při odesílání emailu:', err));

    // Odeslání potvrzení zákazníkovi
    emailjs.send('service_0zno8xf', 'template_3qhk5v4', templateParams)
      .then(() => {
        console.log('Potvrzení odesláno zákazníkovi');
        alert("Objednávka byla úspěšně odeslána. Zkontrolujte svůj email.");
        finalForm.reset();
        localStorage.removeItem("orderData");
      })
      .catch(err => console.error('Chyba při odesílání potvrzení:', err));
  });
});
