/* global React */
const { useState, useEffect } = React;

/* =====================================================
   TVR Booking UI Kit · components
   ===================================================== */

/* ----------- Bookings store (prototype, localStorage) -----------
   Persists confirmed bookings in the customer's own browser. This is enough
   to prevent ONE customer from double-booking themselves, and to demo the
   conflict-blocking UX. It is NOT a real reservation system — two different
   customers in different browsers will not see each other's bookings.
   For real availability you need a backend (Firebase, Supabase, etc.).

   Schema in localStorage:
     { [trailerId]: [{ id, pickup, dropoff, name, bookedAt }] }
*/
const BOOKINGS_KEY = "tvr_bookings_v1";
const Bookings = {
  load() {
    try { return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "{}"); }
    catch (e) { return {}; }
  },
  save(obj) {
    try { localStorage.setItem(BOOKINGS_KEY, JSON.stringify(obj)); } catch (e) {}
  },
  forTrailer(trailerId) {
    const all = Bookings.load();
    return all[trailerId] || [];
  },
  add(trailerId, b) {
    const all = Bookings.load();
    all[trailerId] = (all[trailerId] || []).concat([b]);
    Bookings.save(all);
  },
  clear() { Bookings.save({}); },
  // Returns the conflicting booking if any, else null. Range [pickup, dropoff]
  // overlaps existing [a, b] iff pickup <= b && dropoff >= a.
  conflict(trailerId, pickup, dropoff) {
    if (!trailerId || !pickup || !dropoff) return null;
    for (const r of Bookings.forTrailer(trailerId)) {
      if (pickup <= r.dropoff && dropoff >= r.pickup) return r;
    }
    return null;
  },
};
// Expose for debugging (run `TVR_Bookings.clear()` in DevTools to wipe).
window.TVR_Bookings = Bookings;

/* ====================================================
   LANGUAGE / TRANSLATIONS
   ==================================================== */
const LangContext = React.createContext({ lang: "en", setLang: () => {} });
function useLang() { return React.useContext(LangContext); }

const TRANSLATIONS = {
  en: {
    bookingLabel: "Booking", needHelp: "Need help?",
    reservationSummary: "Reservation summary", noTrailerSelected: "No trailer selected",
    pickup: "Pickup", return: "Return", duration: "Duration", day: "day", days: "days",
    tax: "Tax (9.25%)", refundableDeposit: "Refundable deposit", chargedToday: "Charged today",
    rentalWeek: "week", rentalWeeks: "weeks",
    step1Title: "Pick a trailer and dates", step1Kicker: "STEP 1 · TRAILER & DATES",
    pickupDate: "Pickup date", returnDate: "Return date", pickupTime: "Pickup time", returnTime: "Return time",
    pickupNotes: "Pickup notes (optional)",
    pickupNotesHint: "Anything we should know — flexibility on the time above, gate codes, what you're hauling, etc.",
    pickupNotesPlaceholder: "e.g. First time renting a trailer — could use a quick walkthrough",
    pickupPastError: "Pickup date can't be in the past.", returnBeforePickup: "Return must be after pickup.",
    trailerAlreadyBooked: "That trailer is already booked for those dates.",
    reservedDates: "Pick a different range or choose the other trailer.",
    checkingAvailability: "Checking availability…", continueCustomerInfo: "Continue · customer info",
    step2Title: "Tell us about you", step2Kicker: "STEP 2 · CUSTOMER INFO",
    fullName: "Full name", fullNameHint: "As shown on your driver's license",
    email: "Email", phone: "Phone", address: "Address", addressPlaceholder: "123 Main St, Chattanooga, TN",
    towVehicleSection: "Tow vehicle", towVehicleHint: "Used to confirm towing capacity",
    towYear: "Year", towYearPlaceholder: "2021",
    towMake: "Make", towMakePlaceholder: "Ford",
    towModel: "Model", towModelPlaceholder: "F-150",
    towEngine: "Engine", towEnginePlaceholder: "3.5L EcoBoost V6",
    hitchQuestion: "Do you have a 2-5/16 inch hitch ball?", hitchHint: "All TVR trailers require a 2-5/16 inch ball coupler",
    hitchYes: "Yes — I have the right hitch ball", hitchNo: "No — I will use TVR's",
    brakeQuestion: "Does your vehicle have a built-in trailer brake controller?", brakeHint: "Tennessee law requires trailer brakes on trailers over 1,500 lbs — both TVR trailers exceed this",
    brakeYes: "My vehicle has a 7-way plug & built-in brake controller", brakeNo: "My vehicle has the 7-way plug but no trailer brake controller (+$10)",
    tripPurpose: "Trip purpose", tripPurposePlaceholder: "Moving · Vehicle transport · Equipment",
    marketingOptIn: "Send me occasional deals and reminders from TVR", optional: "(optional)",
    continueUploadDocs: "Continue · upload documents",
    step3Title: "Upload documents", step3Kicker: "STEP 3 · ID & INSURANCE",
    driverLicense: "Driver's license", driverLicenseHint: "Front of ID.",
    insuranceCard: "Insurance card", insuranceCardHint: "Auto policy that covers driver and vehicle used.",
    uploading: "uploading…", uploaded: "uploaded", replace: "Replace", upload: "Upload", tapUpload: "Tap to upload", tapReplace: "Tap to replace",
    privacyTitle: "Privacy",
    privacyText: "Documents are stored encrypted, viewable only by TVR yard staff for the rental period, and deleted 90 days after return. See the rental agreement for details.",
    privacyTextShort: "Documents are stored encrypted, viewable only by TVR yard staff for the rental period, and deleted 90 days after return.",
    continueAgreement: "Continue · rental agreement",
    step23Title: "Your info & documents", step23Kicker: "STEP 2 · CUSTOMER INFO & ID",
    returningCustomer: "Returning customer?", signInPrefill: "Sign in to pre-fill →",
    signInTitle: "Sign in to your TVR account", emailPlaceholder: "Email", passwordPlaceholder: "Password",
    signIn: "Sign in", signingIn: "Signing in…", cancel: "Cancel",
    signedIn: "Signed in.", signedInDesc: "Your info has been pre-filled — review it below and upload your documents.",
    invalidCredentials: "Invalid email or password.", networkError: "Network error. Please try again.",
    documentsSection: "Documents",
    step4Title: "Sign the rental agreement", step4Kicker: "STEP 4 · AGREEMENT",
    agreementIntro: "Scroll through the full agreement below, then sign by typing your full name — this counts as a legal e-signature. We'll email you a signed copy.",
    agreementNote: null,
    downloadPDF: "Download PDF ›", agreementTitle: "TVR Rental Agreement",
    scrollToUnlock: "Scroll through the full agreement above to unlock the signature.",
    scrollToUnlockPay: "Scroll through the full agreement above to unlock the signature and payment.",
    signatureLabel: "Signature", signedBy: "SIGNED BY (RENTER)", dateLabel: "DATE",
    signaturePlaceholder: "Type your full legal name",
    agreementCheckbox: "I have read and agree to the TVR Rental Agreement above (§1–§18). I confirm all information I provided is accurate. I authorize TVR to authorize a deposit on my card, which will only be captured upon booking approval. I understand my typed name constitutes a legally binding e-signature under the ESIGN Act.",
    continuePayment: "Continue · payment",
    step6Title: "Payment", step6Kicker: "STEP 6 · PAYMENT",
    step3bTitle: "Sign & pay", step3bKicker: "STEP 3 · AGREEMENT & PAYMENT",
    step3bIntro: "Scroll through the full agreement below, then sign and pay to complete your booking.",
    paymentSection: "Payment",
    cardholderName: "Cardholder name", nameOnCard: "Name on card", cardDetails: "Card details",
    loadingCardField: "Loading secure card field…", cardFieldHint: "Card number, expiry, CVC, and ZIP. Powered by Stripe.",
    haveCoupon: "▼ Have a coupon code?", hideCoupon: "▲ Hide coupon code",
    enterCode: "Enter code", apply: "Apply",
    couponApplied: "Coupon applied — no payment required. No card will be charged.",
    couponAppliedShort: "Coupon applied — no payment required.",
    codeAppliedFree: "Code applied — no charge.",
    couponMultiDayError: "This code is only valid on rentals of 2+ days.",
    couponInvalidError: "Invalid code.", couponValidateError: "Could not validate — try submitting anyway.",
    testModeTitle: "Stripe Test Mode",
    testModeDesc: "No card will be charged. Use test card",
    processing: "Processing…", completeFree: "Complete Booking (Free)", completeFreeShort: "Complete booking (free)",
    reservationSubmitted: "RESERVATION #{id} · SUBMITTED",
    youreSet: "You're set,", confirmationSuffix: ".",
    bookingPendingTitle: "Your booking is pending review.",
    bookingPendingDesc: "You'll receive a confirmation email once TVR approves your reservation. This typically happens within a few hours during business hours.",
    pickupLabel: "Pickup", returnLabel: "Return", confirmationLabel: "Confirmation", sentToPhone: "Sent to phone",
    addToCalendar: "Add to calendar", newReservation: "New reservation",
    bookFasterTitle: "Book faster next time",
    bookFasterDesc: "Save your info so you don't have to re-enter it next time.",
    choosePassword: "Choose a password", createAccount: "Create account", creating: "Creating…",
    accountCreated: "Account created.", accountCreatedDesc: "Next time you book, sign in to skip entering your details.",
    passwordTooShort: "Password must be at least 6 characters.", somethingWentWrong: "Something went wrong.",
    back: "← Back",
  },
  es: {
    bookingLabel: "Reserva", needHelp: "¿Necesita ayuda?",
    reservationSummary: "Resumen de reserva", noTrailerSelected: "Ningún remolque seleccionado",
    pickup: "Recogida", return: "Devolución", duration: "Duración", day: "día", days: "días",
    tax: "Impuesto (9.25%)", refundableDeposit: "Depósito reembolsable", chargedToday: "Cobro hoy",
    rentalWeek: "semana", rentalWeeks: "semanas",
    step1Title: "Seleccione un remolque y fechas", step1Kicker: "PASO 1 · REMOLQUE Y FECHAS",
    pickupDate: "Fecha de recogida", returnDate: "Fecha de devolución", pickupTime: "Hora de recogida", returnTime: "Hora de devolución",
    pickupNotes: "Notas de recogida (opcional)",
    pickupNotesHint: "Cualquier cosa que debamos saber — flexibilidad de horario, códigos de acceso, qué transportará, etc.",
    pickupNotesPlaceholder: "Ej. Primera vez rentando un remolque — agradecería una introducción rápida",
    pickupPastError: "La fecha de recogida no puede ser en el pasado.", returnBeforePickup: "La devolución debe ser después de la recogida.",
    trailerAlreadyBooked: "Ese remolque ya está reservado para esas fechas.",
    reservedDates: "Elija un rango diferente o seleccione el otro remolque.",
    checkingAvailability: "Verificando disponibilidad…", continueCustomerInfo: "Continuar · información del cliente",
    step2Title: "Cuéntenos sobre usted", step2Kicker: "PASO 2 · INFORMACIÓN DEL CLIENTE",
    fullName: "Nombre completo", fullNameHint: "Tal como aparece en su licencia de conducir",
    email: "Correo electrónico", phone: "Teléfono", address: "Dirección", addressPlaceholder: "123 Main St, Chattanooga, TN",
    towVehicleSection: "Vehículo de remolque", towVehicleHint: "Para confirmar capacidad de remolque",
    towYear: "Año", towYearPlaceholder: "2021",
    towMake: "Marca", towMakePlaceholder: "Ford",
    towModel: "Modelo", towModelPlaceholder: "F-150",
    towEngine: "Motor", towEnginePlaceholder: "3.5L EcoBoost V6",
    hitchQuestion: "¿Tiene una bola de enganche de 2-5/16 pulgadas?", hitchHint: "Todos los remolques de TVR requieren una bola de 2-5/16 pulgadas",
    hitchYes: "Sí — tengo la bola de enganche correcta", hitchNo: "No — usaré la de TVR",
    brakeQuestion: "¿Su vehículo tiene un controlador de frenos de remolque integrado?", brakeHint: "La ley de Tennessee requiere frenos en remolques de más de 1,500 lbs — ambos remolques de TVR superan este límite",
    brakeYes: "Mi vehículo tiene enchufe de 7 vías y controlador de frenos integrado", brakeNo: "Mi vehículo tiene el enchufe de 7 vías pero no tiene controlador de frenos (+$10)",
    tripPurpose: "Propósito del viaje", tripPurposePlaceholder: "Mudanza · Transporte de vehículos · Equipos",
    marketingOptIn: "Envíenme ofertas y recordatorios ocasionales de TVR", optional: "(opcional)",
    continueUploadDocs: "Continuar · subir documentos",
    step3Title: "Subir documentos", step3Kicker: "PASO 3 · ID Y SEGURO",
    driverLicense: "Licencia de conducir", driverLicenseHint: "Parte frontal de la identificación.",
    insuranceCard: "Tarjeta de seguro", insuranceCardHint: "Póliza de auto que cubre al conductor y el vehículo utilizado.",
    uploading: "subiendo…", uploaded: "subido", replace: "Reemplazar", upload: "Subir", tapUpload: "Toca para subir", tapReplace: "Toca para reemplazar",
    privacyTitle: "Privacidad",
    privacyText: "Los documentos se almacenan cifrados, visibles únicamente por el personal de TVR durante el período de alquiler, y se eliminan 90 días después de la devolución. Consulte el contrato de alquiler para más detalles.",
    privacyTextShort: "Los documentos se almacenan cifrados, visibles únicamente por el personal de TVR durante el período de alquiler, y se eliminan 90 días después de la devolución.",
    continueAgreement: "Continuar · contrato de alquiler",
    step23Title: "Su información y documentos", step23Kicker: "PASO 2 · INFO DEL CLIENTE E ID",
    returningCustomer: "¿Cliente habitual?", signInPrefill: "Iniciar sesión para pre-rellenar →",
    signInTitle: "Inicie sesión en su cuenta TVR", emailPlaceholder: "Correo electrónico", passwordPlaceholder: "Contraseña",
    signIn: "Iniciar sesión", signingIn: "Iniciando sesión…", cancel: "Cancelar",
    signedIn: "Sesión iniciada.", signedInDesc: "Su información ha sido pre-rellenada — revísela abajo y suba sus documentos.",
    invalidCredentials: "Correo o contraseña no válidos.", networkError: "Error de red. Por favor, inténtelo de nuevo.",
    documentsSection: "Documentos",
    step4Title: "Firmar el contrato de alquiler", step4Kicker: "PASO 4 · CONTRATO",
    agreementIntro: "Desplace el texto completo del contrato a continuación, luego firme escribiendo su nombre completo — esto tiene validez como firma electrónica legal. Le enviaremos una copia firmada.",
    agreementNote: "Nota: El contrato está en inglés. Llame al (423) 395-1377 si tiene preguntas antes de firmar.",
    downloadPDF: "Descargar PDF ›", agreementTitle: "Contrato de Alquiler TVR",
    scrollToUnlock: "Desplace el texto completo del contrato para desbloquear la firma.",
    scrollToUnlockPay: "Desplace el texto completo del contrato para desbloquear la firma y el pago.",
    signatureLabel: "Firma", signedBy: "FIRMADO POR (ARRENDATARIO)", dateLabel: "FECHA",
    signaturePlaceholder: "Escriba su nombre legal completo",
    agreementCheckbox: "He leído y acepto el Contrato de Alquiler TVR (§1–§18). Confirmo que toda la información que proporcioné es precisa. Autorizo a TVR a autorizar un depósito en mi tarjeta, que solo se cobrará una vez aprobada la reserva. Entiendo que mi nombre escrito constituye una firma electrónica legalmente vinculante.",
    continuePayment: "Continuar · pago",
    step6Title: "Pago", step6Kicker: "PASO 6 · PAGO",
    step3bTitle: "Firmar y pagar", step3bKicker: "PASO 3 · CONTRATO Y PAGO",
    step3bIntro: "Desplace el texto completo del contrato a continuación, luego firme y pague para completar su reserva.",
    paymentSection: "Pago",
    cardholderName: "Nombre del titular de la tarjeta", nameOnCard: "Nombre en la tarjeta", cardDetails: "Datos de la tarjeta",
    loadingCardField: "Cargando campo de tarjeta seguro…", cardFieldHint: "Número de tarjeta, vencimiento, CVC y código postal. Powered by Stripe.",
    haveCoupon: "▼ ¿Tiene un código de cupón?", hideCoupon: "▲ Ocultar código de cupón",
    enterCode: "Ingrese código", apply: "Aplicar",
    couponApplied: "Cupón aplicado — no se requiere pago. No se cobrará ninguna tarjeta.",
    couponAppliedShort: "Cupón aplicado — no se requiere pago.",
    codeAppliedFree: "Código aplicado — sin costo.",
    couponMultiDayError: "Este código solo es válido para alquileres de 2+ días.",
    couponInvalidError: "Código no válido.", couponValidateError: "No se pudo validar — intente enviar de todas formas.",
    testModeTitle: "Modo de Prueba de Stripe",
    testModeDesc: "No se cobrará ninguna tarjeta. Use la tarjeta de prueba",
    processing: "Procesando…", completeFree: "Completar Reserva (Gratis)", completeFreeShort: "Completar reserva (gratis)",
    reservationSubmitted: "RESERVA #{id} · ENVIADA",
    youreSet: "¡Listo,", confirmationSuffix: "!",
    bookingPendingTitle: "Su reserva está pendiente de revisión.",
    bookingPendingDesc: "Recibirá un correo de confirmación una vez que TVR apruebe su reserva. Esto generalmente ocurre en pocas horas durante el horario comercial.",
    pickupLabel: "Recogida", returnLabel: "Devolución", confirmationLabel: "Confirmación", sentToPhone: "Enviado al teléfono",
    addToCalendar: "Agregar al calendario", newReservation: "Nueva reserva",
    bookFasterTitle: "Reserve más rápido la próxima vez",
    bookFasterDesc: "Guarde su información para no tener que ingresarla la próxima vez.",
    choosePassword: "Elija una contraseña", createAccount: "Crear cuenta", creating: "Creando…",
    accountCreated: "Cuenta creada.", accountCreatedDesc: "La próxima vez que reserve, inicie sesión para omitir el ingreso de datos.",
    passwordTooShort: "La contraseña debe tener al menos 6 caracteres.", somethingWentWrong: "Algo salió mal.",
    back: "← Atrás",
  },
};

function useWindowWidth() {
  const [w, setW] = React.useState(() => window.innerWidth);
  React.useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return w;
}

function calcRental(trailer, days) {
  if (!trailer || !days) return 0;
  const weeks = Math.floor(days / 7);
  const extra = days % 7;
  if (!weeks || !trailer.weekly) return trailer.daily * days;
  return weeks * trailer.weekly + extra * trailer.daily;
}

function rentalLabel(trailer, days, lang) {
  const tr = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const rental = lang === "es" ? "Alquiler" : "Rental";
  const weeks = Math.floor(days / 7);
  const extra = days % 7;
  if (!weeks || !trailer?.weekly) return rental + " · " + days + "d";
  if (extra === 0) return weeks === 1 ? rental + " · 1 " + tr.rentalWeek : rental + " · " + weeks + " " + tr.rentalWeeks;
  return rental + " · " + weeks + "wk + " + extra + "d";
}

function todayISO() { return new Date().toISOString().slice(0, 10); }
function fmtDate(s) {
  if (!s) return "";
  const [y, m, d] = s.split("-");
  return `${m}/${d}/${y.slice(2)}`;
}
function fmtTime(t) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

/* ----------- Primitives ----------- */
function BkButton({ variant = "primary", children, onClick, disabled, full, ...rest }) {
  const base = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    height: 48, padding: "0 32px", border: 0,
    font: '700 14px/1 "Inter", system-ui, sans-serif',
    letterSpacing: "0.5px", cursor: disabled ? "not-allowed" : "pointer",
    width: full ? "100%" : "auto",
    transition: "background-color 120ms ease-out, color 120ms ease-out, border-color 120ms ease-out",
    whiteSpace: "nowrap",
  };
  const variants = {
    primary:   { background: disabled ? "#d6d6d6" : "#1568be", color: disabled ? "#6b6b6b" : "#fff" },
    secondary: { background: "#fff", color: "#262626", border: "1px solid #cccccc" },
    onDark:    { background: "transparent", color: "#fff", border: "1px solid #fff" },
    ghost:     { background: "transparent", color: "#262626" },
  };
  return <button style={{...base, ...variants[variant]}} onClick={onClick} disabled={disabled} {...rest}>{children}</button>;
}

function Field({ label, hint, error, children }) {
  return (
    <label style={{ display: "block" }}>
      <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626", marginBottom: 10 }}>{label}</div>
      {children}
      {hint && !error && <div style={{ font: '400 11px/1.4 "Inter", sans-serif', color: "#6b6b6b", marginTop: 6, letterSpacing: "0.3px" }}>{hint}</div>}
      {error && <div style={{ font: '400 11px/1.4 "Inter", sans-serif', color: "#dc2626", marginTop: 6, letterSpacing: "0.3px" }}>{error}</div>}
    </label>
  );
}

function Input({ value, onChange, placeholder, type = "text", min, max, autoComplete }) {
  const isMobile = useWindowWidth() < 768;
  return (
    <input value={value || ""} onChange={e => onChange?.(e.target.value)} placeholder={placeholder} type={type}
      min={min} max={max} autoComplete={autoComplete}
      style={{
        display: "block", width: "100%", height: isMobile ? 44 : 48, padding: isMobile ? "10px 14px" : "14px 16px",
        background: "#fff", color: "#262626", border: "1px solid #e6e6e6", borderRadius: 0,
        font: '300 16px/1.55 "Inter", sans-serif', outline: "none",
      }}
      onFocus={e => e.target.style.borderColor = "#262626"}
      onBlur={e => e.target.style.borderColor = "#e6e6e6"}
    />
  );
}

function Select({ value, onChange, options }) {
  return (
    <select value={value || ""} onChange={e => onChange?.(e.target.value)}
      style={{
        display: "block", width: "100%", height: 48, padding: "0 16px",
        background: "#fff", color: "#262626", border: "1px solid #e6e6e6", borderRadius: 0,
        font: '300 16px/1 "Inter", sans-serif', outline: "none",
        appearance: "none",
        backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23262626' stroke-width='2'><polyline points='6 9 12 15 18 9'/></svg>\")",
        backgroundRepeat: "no-repeat", backgroundPosition: "right 16px center",
      }}>
      <option value="" disabled>Select…</option>
      {options.map(o => <option key={o.value || o} value={o.value || o}>{o.label || o}</option>)}
    </select>
  );
}

function AddressAutocomplete({ state, setState }) {
  const inputRef = React.useRef(null);
  const acRef    = React.useRef(null);

  React.useEffect(() => {
    if (!inputRef.current) return;
    const init = () => {
      if (!window.google?.maps?.places) return;
      acRef.current = new window.google.maps.places.Autocomplete(inputRef.current, {
        types: ["address"],
        componentRestrictions: { country: "us" },
        fields: ["address_components"],
      });
      acRef.current.addListener("place_changed", () => {
        const place = acRef.current.getPlace();
        if (!place?.address_components) return;
        const get  = (t) => place.address_components.find(c => c.types.includes(t))?.long_name  || "";
        const getS = (t) => place.address_components.find(c => c.types.includes(t))?.short_name || "";
        const street = [get("street_number"), get("route")].filter(Boolean).join(" ");
        const city   = get("locality") || get("sublocality") || get("administrative_area_level_2");
        const state2 = getS("administrative_area_level_1");
        const zip    = get("postal_code");
        setState(s => ({ ...s, address: street, city, stateZip: [state2, zip].filter(Boolean).join(" ") }));
        if (inputRef.current) inputRef.current.value = street;
      });
    };
    if (window.google?.maps?.places) { init(); }
    else {
      const t = setInterval(() => { if (window.google?.maps?.places) { init(); clearInterval(t); } }, 200);
      return () => clearInterval(t);
    }
  }, []);

  return (
    <input ref={inputRef} defaultValue={state.address || ""}
      onChange={e => setState(s => ({ ...s, address: e.target.value }))}
      placeholder="123 Main St, Chattanooga, TN"
      autoComplete="off"
      style={{
        display: "block", width: "100%", height: 48, padding: "14px 16px",
        background: "#fff", color: "#262626", border: "1px solid #e6e6e6", borderRadius: 0,
        font: '300 16px/1.55 "Inter", sans-serif', outline: "none",
      }}
      onFocus={e => e.target.style.borderColor = "#262626"}
      onBlur={e  => e.target.style.borderColor = "#e6e6e6"}
    />
  );
}

/* ----------- Top bar + Stepper ----------- */
function TopBar() {
  const isMobile = useWindowWidth() < 768;
  const { lang, setLang } = useLang();
  const tr = TRANSLATIONS[lang];
  return (
    <header style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      height: 64, padding: isMobile ? "0 16px" : "0 32px",
      background: "#fff", borderBottom: "1px solid #e6e6e6",
      position: "sticky", top: 0, zIndex: 60,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, overflow: "hidden" }}>
        <img src="assets/tvr-logo-mark.png" alt="TVR" style={{ height: 28, width: "auto", display: "block", flexShrink: 0 }} />
        {!isMobile && <span style={{ font: '800 16px/1 "Barlow Condensed", "Arial Narrow", Arial, sans-serif', fontStyle: "italic", color: "#1568be", textTransform: "uppercase", letterSpacing: "0.5px", whiteSpace: "nowrap" }}>Tennessee Valley Rentals LLC</span>}
        <span style={{ font: '400 13px/1 "Inter", sans-serif', color: "#6b6b6b", letterSpacing: "1px", textTransform: "uppercase", marginLeft: 4, paddingLeft: isMobile ? 8 : 12, borderLeft: "1px solid #e6e6e6", whiteSpace: "nowrap" }}>{tr.bookingLabel}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        {!isMobile && (
          <span style={{ font: '400 13px/1 "Inter", sans-serif', color: "#6b6b6b" }}>
            {tr.needHelp} <span style={{ color: "#262626", fontWeight: 700 }}>(423) 395-1377</span>
          </span>
        )}
        <div style={{ display: "flex", border: "1px solid #e6e6e6", overflow: "hidden" }}>
          {["en", "es"].map(l => (
            <button key={l} onClick={() => setLang(l)} style={{
              padding: "6px 12px", border: 0, cursor: "pointer",
              font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1px",
              background: lang === l ? "#1568be" : "#fff",
              color: lang === l ? "#fff" : "#6b6b6b",
            }}>{l.toUpperCase()}</button>
          ))}
        </div>
      </div>
    </header>
  );
}

function Stepper({ steps, current }) {
  const isMobile = useWindowWidth() < 640;
  return (
    <nav style={{
      display: "grid", gridTemplateColumns: `repeat(${steps.length}, 1fr)`,
      background: "#fff", borderBottom: "1px solid #e6e6e6",
    }}>
      {steps.map((s, i) => {
        const state = i < current ? "done" : i === current ? "active" : "pending";
        return (
          <div key={i} style={{
            padding: isMobile ? "12px 4px" : "20px 16px",
            borderBottom: state === "active" ? "2px solid #1568be" : "2px solid transparent",
            display: "flex", alignItems: "center", justifyContent: isMobile ? "center" : "flex-start", gap: 12,
          }}>
            <span style={{
              width: 24, height: 24, flexShrink: 0,
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              background: state === "done" ? "#1568be" : state === "active" ? "#262626" : "#fff",
              color: state === "pending" ? "#9a9a9a" : "#fff",
              border: state === "pending" ? "1px solid #cccccc" : "0",
              font: '700 11px/1 "Inter", sans-serif',
            }}>{state === "done" ? "✓" : i + 1}</span>
            {!isMobile && (
              <span style={{
                font: '700 11px/1.3 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase",
                color: state === "pending" ? "#9a9a9a" : "#262626",
              }}>{s}</span>
            )}
          </div>
        );
      })}
    </nav>
  );
}

/* ----------- Order Summary (sticky rail) ----------- */
function OrderSummary({ state }) {
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang];
  const trailer = TRAILERS[state.trailerId];
  const days = state.days || 1;
  const rental = trailer ? calcRental(trailer, days) : 0;
  const brakeControllerFee = state.brakeController === "No — 7-way plug, no built-in brake controller" ? 10 : 0;

  const subtotal = rental + brakeControllerFee;
  const tax = Math.round(subtotal * 0.0925);
  const deposit = trailer?.deposit || 200;
  const total = subtotal + tax + deposit;

  return (
    <aside style={{
      position: "sticky", top: 144, alignSelf: "start",
      background: "#fff", padding: 24, border: "1px solid #e6e6e6",
    }}>
      <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626", marginBottom: 16 }}>{tr.reservationSummary}</div>
      {trailer ? (
        <div style={{ background: "#f4f6f9", padding: 16, marginBottom: 16, display: "flex", alignItems: "center", gap: 14, overflow: "hidden" }}>
          <img src={trailer.photo} alt="" style={{ width: 80, height: 60, objectFit: "contain", transform: `scale(${trailer.photoScale || 1})`, transformOrigin: "center center" }}/>
          <div>
            <div style={{ font: '700 14px/1.3 "Inter", sans-serif', color: "#262626" }}>{trailer.name}</div>
            <div style={{ font: '300 12px/1.4 "Inter", sans-serif', color: "#6b6b6b", marginTop: 2 }}>{trailer.kicker}</div>
          </div>
        </div>
      ) : (
        <div style={{ background: "#f4f6f9", padding: 24, marginBottom: 16, font: '400 12px/1.4 "Inter", sans-serif', color: "#9a9a9a", textTransform: "uppercase", letterSpacing: "1px", textAlign: "center" }}>{tr.noTrailerSelected}</div>
      )}

      <div style={{ display: "grid", gap: 10, paddingBottom: 16, borderBottom: "1px solid #e6e6e6" }}>
        <SummaryRow k={tr.pickup} v={state.pickup ? state.pickup + (state.pickupTime ? " · " + fmtTime(state.pickupTime) : "") : "—"}/>
        <SummaryRow k={tr.return} v={state.dropoff ? state.dropoff + (state.dropoffTime ? " · " + fmtTime(state.dropoffTime) : "") : "—"}/>
        <SummaryRow k={tr.duration} v={days + " " + (days !== 1 ? tr.days : tr.day)}/>
      </div>

      <div style={{ display: "grid", gap: 8, padding: "16px 0", borderBottom: "1px solid #e6e6e6" }}>
        <PriceRow k={rentalLabel(trailer, days, lang)} v={rental ? "$" + rental : "—"}/>
        {brakeControllerFee > 0 && <PriceRow k="Brake controller rental" v="$10"/>}
        <PriceRow k={tr.tax} v={subtotal ? "$" + tax : "—"}/>
        <PriceRow k={tr.refundableDeposit} v={"$" + deposit}/>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: 16 }}>
        <span style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626" }}>{tr.chargedToday}</span>
        <span style={{ font: '700 24px/1 "Inter", sans-serif', color: "#262626" }}>${total}</span>
      </div>
    </aside>
  );
}

function SummaryRow({ k, v }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
      <span style={{ font: '700 10px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b" }}>{k}</span>
      <span style={{ font: '300 13px/1.4 "Inter", sans-serif', color: "#262626", textAlign: "right" }}>{v}</span>
    </div>
  );
}
function PriceRow({ k, v }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
      <span style={{ font: '300 14px/1 "Inter", sans-serif', color: "#3c3c3c" }}>{k}</span>
      <span style={{ font: '300 14px/1 "Inter", sans-serif', color: "#262626" }}>{v}</span>
    </div>
  );
}

/* ----------- Trailer data — derived from window.TVR_CONTENT.fleet ----------- */
/* TRAILERS is a Proxy that always reflects the current content.js fleet list,
   so adding a trailer there flows through to the booking flow automatically. */
const TRAILERS = new Proxy({}, {
  get(_, key) {
    const fleet = (window.TVR_CONTENT && window.TVR_CONTENT.fleet) || [];
    if (key === Symbol.iterator || key === "length") return undefined;
    const t = fleet.find(x => x.id === key);
    return t ? { id: t.id, name: t.name, kicker: t.kickerBooking || t.kicker,
                 photo: t.photo, daily: t.daily, weekly: t.weekly, deposit: t.deposit,
                 photoScale: t.photoScale || 1 } : undefined;
  },
  ownKeys() { return ((window.TVR_CONTENT && window.TVR_CONTENT.fleet) || []).map(t => t.id); },
  getOwnPropertyDescriptor() { return { enumerable: true, configurable: true }; },
});
// Helper used inside the trailer-picker step
function listTrailers() {
  const fleet = (window.TVR_CONTENT && window.TVR_CONTENT.fleet) || [];
  return fleet
    .filter(t => !t.contactOnly)
    .map(t => ({ id: t.id, name: t.name, kicker: t.kickerBooking || t.kicker,
                 photo: t.photo, daily: t.daily, weekly: t.weekly, photoScale: t.photoScale || 1 }));
}

/* ====================================================
   STEPS
   ==================================================== */

/* ---------- 1. Pick trailer + dates ---------- */
function StepTrailerDates({ state, setState, onNext }) {
  const today = todayISO();
  const isMobile = useWindowWidth() < 768;
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang];
  const [loadingAvail, setLoadingAvail] = React.useState(false);

  // When a trailer is selected, pull its booked ranges from the server and
  // merge them into localStorage so conflict detection sees real bookings.
  React.useEffect(() => {
    if (!state.trailerId) return;
    setLoadingAvail(true);
    fetch("/.netlify/functions/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "availability", trailerId: state.trailerId }),
    })
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (!d || !d.bookings) return;
        // Replace stored bookings with server's authoritative list so removals (cancellations, completions) are reflected.
        const all = Bookings.load();
        all[state.trailerId] = d.bookings;
        Bookings.save(all);
      })
      .catch(() => {}) // Silently fail if no backend (prototype mode)
      .finally(() => setLoadingAvail(false));
  }, [state.trailerId]);

  // Sanity-check the date range and surface any conflict with stored bookings.
  const pickupDT = state.pickup  ? new Date(state.pickup  + "T" + (state.pickupTime  || DEFAULT_PICKUP_TIME)) : null;
  const dropoffDT = state.dropoff ? new Date(state.dropoff + "T" + (state.dropoffTime || DEFAULT_PICKUP_TIME)) : null;
  const dateOrderOk  = !pickupDT || !dropoffDT || dropoffDT > pickupDT;
  const pickupPastOk = !state.pickup  || state.pickup  >= today;
  const adminOverride = new URLSearchParams(window.location.search).get("admin") === "1";
  const conflict     = state.trailerId && dateOrderOk && pickupPastOk && !adminOverride
    ? Bookings.conflict(state.trailerId, state.pickup, state.dropoff)
    : null;
  const valid = state.trailerId && state.pickup && state.dropoff &&
                dateOrderOk && pickupPastOk && !conflict;
  return (
    <StepShell title={tr.step1Title} kicker={tr.step1Kicker}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: 16, marginBottom: 32 }}>
        {listTrailers().map(t => {
          const sel = state.trailerId === t.id;
          return (
            <button key={t.id} onClick={() => setState({...state, trailerId: t.id})} style={{
              textAlign: "left", padding: 0, background: "#fff", cursor: "pointer",
              border: sel ? "2px solid #1568be" : "1px solid #e6e6e6",
              display: "flex", flexDirection: "column",
            }}>
              <div style={{ background: "#f4f6f9", padding: 16, display: "flex", justifyContent: "center", alignItems: "center", height: 160, overflow: "hidden" }}>
                <img src={t.photo} alt="" style={{ width: "85%", height: "100%", objectFit: "contain", transform: `scale(${t.photoScale || 1})`, transformOrigin: "center center" }}/>
              </div>
              <div style={{ padding: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ font: '700 18px/1.3 "Inter", sans-serif', color: "#262626" }}>{t.name}</div>
                  <div style={{ font: '300 13px/1.4 "Inter", sans-serif', color: "#6b6b6b", marginTop: 4 }}>{t.kicker}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ font: '700 18px/1 "Inter", sans-serif', color: "#262626" }}>${t.daily}<span style={{ font: '300 12px/1 "Inter", sans-serif', color: "#6b6b6b" }}>/d</span></div>
                  {t.weekly && <div style={{ font: '300 12px/1.3 "Inter", sans-serif', color: "#6b6b6b", marginTop: 4 }}>${t.weekly}/wk</div>}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {isMobile ? (
        <div style={{ border: "1px solid #e6e6e6", marginBottom: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)" }}>
            <div style={{ padding: "14px 16px", borderRight: "1px solid #e6e6e6", borderBottom: "1px solid #e6e6e6" }}>
              <div style={{ font: '700 10px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginBottom: 10 }}>{tr.pickupDate}</div>
              <input type="date" min={today} value={state.pickup || ""}
                onChange={e => { const d = computeDays(e.target.value, state.pickupTime, state.dropoff, state.dropoffTime); setState({...state, pickup: e.target.value, days: d}); }}
                style={{ border: 0, outline: "none", font: '300 16px/1.4 "Inter", sans-serif', color: "#262626", width: "100%", background: "transparent", padding: 0 }}
              />
            </div>
            <div style={{ padding: "14px 16px", borderBottom: "1px solid #e6e6e6" }}>
              <div style={{ font: '700 10px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginBottom: 10 }}>{tr.returnDate}</div>
              <input type="date" min={state.pickup || today} value={state.dropoff || ""}
                onChange={e => { const d = computeDays(state.pickup, state.pickupTime, e.target.value, state.dropoffTime); setState({...state, dropoff: e.target.value, days: d}); }}
                style={{ border: 0, outline: "none", font: '300 16px/1.4 "Inter", sans-serif', color: "#262626", width: "100%", background: "transparent", padding: 0 }}
              />
            </div>
            <div style={{ padding: "14px 16px", borderRight: "1px solid #e6e6e6" }}>
              <div style={{ font: '700 10px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginBottom: 10 }}>{tr.pickupTime}</div>
              <select value={state.pickupTime || DEFAULT_PICKUP_TIME}
                onChange={e => { const d = computeDays(state.pickup, e.target.value, state.dropoff, state.dropoffTime); setState({...state, pickupTime: e.target.value, days: d}); }}
                style={{ border: 0, outline: "none", font: '300 16px/1.4 "Inter", sans-serif', color: "#262626", width: "100%", background: "transparent", padding: 0 }}
              >
                {HOUR_OPTIONS.map(h => <option key={h.value} value={h.value}>{h.label}</option>)}
              </select>
            </div>
            <div style={{ padding: "14px 16px" }}>
              <div style={{ font: '700 10px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginBottom: 10 }}>{tr.returnTime}</div>
              <select value={state.dropoffTime || DEFAULT_PICKUP_TIME}
                onChange={e => { const d = computeDays(state.pickup, state.pickupTime, state.dropoff, e.target.value); setState({...state, dropoffTime: e.target.value, days: d}); }}
                style={{ border: 0, outline: "none", font: '300 16px/1.4 "Inter", sans-serif', color: "#262626", width: "100%", background: "transparent", padding: 0 }}
              >
                {HOUR_OPTIONS.map(h => <option key={h.value} value={h.value}>{h.label}</option>)}
              </select>
            </div>
          </div>
          {(state.pickup && !pickupPastOk) || (state.pickup && state.dropoff && !dateOrderOk) ? (
            <div style={{ padding: "8px 16px", background: "#fff2f2", borderTop: "1px solid #fecaca", font: '400 11px/1.4 "Inter", sans-serif', color: "#dc2626" }}>
              {!pickupPastOk ? tr.pickupPastError : tr.returnBeforePickup}
            </div>
          ) : null}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 12 }}>
          <Field label={tr.pickupDate} error={state.pickup && !pickupPastOk ? tr.pickupPastError : null}>
            <Input type="date" min={today} value={state.pickup} onChange={v => {
              const d = computeDays(v, state.pickupTime, state.dropoff, state.dropoffTime);
              setState({...state, pickup: v, days: d});
            }}/>
          </Field>
          <Field label={tr.returnDate} error={state.pickup && state.dropoff && !dateOrderOk ? tr.returnBeforePickup : null}>
            <Input type="date" min={state.pickup || today} value={state.dropoff} onChange={v => {
              const d = computeDays(state.pickup, state.pickupTime, v, state.dropoffTime);
              setState({...state, dropoff: v, days: d});
            }}/>
          </Field>
          <Field label={tr.pickupTime}>
            <Select value={state.pickupTime || DEFAULT_PICKUP_TIME} options={HOUR_OPTIONS} onChange={v => {
              const d = computeDays(state.pickup, v, state.dropoff, state.dropoffTime);
              setState({...state, pickupTime: v, days: d});
            }}/>
          </Field>
          <Field label={tr.returnTime}>
            <Select value={state.dropoffTime || DEFAULT_PICKUP_TIME} options={HOUR_OPTIONS} onChange={v => {
              const d = computeDays(state.pickup, state.pickupTime, state.dropoff, v);
              setState({...state, dropoffTime: v, days: d});
            }}/>
          </Field>
        </div>
      )}

      {conflict && (
        <div style={{ padding: "14px 16px", background: "#fff2f2", borderLeft: "3px solid #b5212b", marginBottom: 24, display: "flex", gap: 12, alignItems: "flex-start" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b5212b" strokeWidth="2" style={{ flexShrink: 0, marginTop: 2 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <div>
            <div style={{ font: '700 13px/1.4 "Inter", sans-serif', color: "#262626", marginBottom: 4 }}>{tr.trailerAlreadyBooked}</div>
            <div style={{ font: '300 13px/1.55 "Inter", sans-serif', color: "#3c3c3c" }}>
              {fmtDate(conflict.pickup)} – {fmtDate(conflict.dropoff)}. {tr.reservedDates}
            </div>
          </div>
        </div>
      )}

      <div style={{ marginBottom: 32 }}>
        <Field label={tr.pickupNotes} hint={tr.pickupNotesHint}>
          <textarea value={state.pickupNote || ""} onChange={e => setState({...state, pickupNote: e.target.value})}
            placeholder={tr.pickupNotesPlaceholder}
            style={{
              display: "block", width: "100%", minHeight: 80, padding: "14px 16px",
              background: "#fff", color: "#262626", border: "1px solid #e6e6e6", borderRadius: 0,
              font: '300 16px/1.55 "Inter", sans-serif', outline: "none", resize: "vertical",
            }}
            onFocus={e => e.target.style.borderColor = "#262626"}
            onBlur={e => e.target.style.borderColor = "#e6e6e6"}
          />
        </Field>
      </div>

      {loadingAvail && (
        <div style={{ font: '300 12px/1 "Inter", sans-serif', color: "#6b6b6b", marginBottom: 16, letterSpacing: "0.5px" }}>
          {tr.checkingAvailability}
        </div>
      )}

      <StepFooter onNext={onNext} nextLabel={tr.continueCustomerInfo} disabled={!valid}/>
    </StepShell>
  );
}

const DEFAULT_PICKUP_TIME = "09:00";

// On-the-hour options only (7 AM – 8 PM) so picking a time is a single click.
const HOUR_OPTIONS = Array.from({length: 14}, (_, i) => {
  const v = String(i + 7).padStart(2, "0") + ":00";
  return { value: v, label: fmtTime(v) };
});

// Billed in 24-hour blocks from the exact pickup moment: under 24h elapsed = 1 day,
// any time over a 24h boundary rolls to the next day (e.g. 24h01m = 2 days).
function computeDays(p, pt, d, dt) {
  if (!p || !d) return 0;
  const dp = new Date(p + "T" + (pt || DEFAULT_PICKUP_TIME));
  const dd = new Date(d + "T" + (dt || DEFAULT_PICKUP_TIME));
  const diffMs = dd - dp;
  if (diffMs <= 0) return 1;
  return Math.ceil(diffMs / (1000*60*60*24));
}

/* ---------- 2. Customer info ---------- */
function StepCustomer({ state, setState, onNext, onBack }) {
  const isMobile = useWindowWidth() < 768;
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang];
  const noTow = !!TRAILERS[state.trailerId]?.noTow;
  const towValid = state.towYear && state.towMake && state.towModel && state.towEngine;
  const valid = state.name && state.email && state.phone && state.address &&
    (noTow || (towValid && state.hitch && state.brakeController));
  function setTowPart(key, val) {
    setState(s => {
      const updated = { ...s, [key]: val };
      updated.tow = [updated.towYear, updated.towMake, updated.towModel, updated.towEngine].filter(Boolean).join(" ");
      return updated;
    });
  }
  return (
    <StepShell title={tr.step2Title} kicker={tr.step2Kicker}>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 20, marginBottom: 32 }}>
        <Field label={tr.fullName} hint={tr.fullNameHint}>
          <Input value={state.name} onChange={v => setState({...state, name: v})} placeholder="Walker Boyd" autoComplete="name"/>
        </Field>
        <Field label={tr.email}>
          <Input type="email" value={state.email} onChange={v => setState({...state, email: v})} placeholder="you@email.com" autoComplete="email"/>
        </Field>
        <Field label={tr.phone}>
          <Input type="tel" value={state.phone} onChange={v => setState({...state, phone: v})} placeholder="(423) 555-0100" autoComplete="tel"/>
        </Field>
        <Field label={tr.address} style={{ gridColumn: isMobile ? "1" : "1 / -1" }}>
          <AddressAutocomplete state={state} setState={setState}/>
        </Field>
        {!noTow && <>
          <Field label={tr.towYear}><Input value={state.towYear||""} onChange={v => setTowPart("towYear", v)} placeholder={tr.towYearPlaceholder}/></Field>
          <Field label={tr.towMake}><Input value={state.towMake||""} onChange={v => setTowPart("towMake", v)} placeholder={tr.towMakePlaceholder}/></Field>
          <Field label={tr.towModel}><Input value={state.towModel||""} onChange={v => setTowPart("towModel", v)} placeholder={tr.towModelPlaceholder}/></Field>
          <Field label={tr.towEngine} hint={tr.towVehicleHint}><Input value={state.towEngine||""} onChange={v => setTowPart("towEngine", v)} placeholder={tr.towEnginePlaceholder}/></Field>
        </>}
        {!noTow && <Field label={tr.hitchQuestion} hint={tr.hitchHint}>
          <Select value={state.hitch} onChange={v => setState({...state, hitch: v})}
            options={[{value: "Yes — I have the right hitch ball", label: tr.hitchYes}, {value: "No — I will use TVR's", label: tr.hitchNo}]}/>
        </Field>}
        {!noTow && <Field label={tr.brakeQuestion} hint={tr.brakeHint}>
          <Select value={state.brakeController || ""} onChange={v => setState({...state, brakeController: v})}
            options={[{value: "Yes — 7-way plug & built-in brake controller", label: tr.brakeYes}, {value: "No — 7-way plug, no built-in brake controller", label: tr.brakeNo}]}/>
        </Field>}
        <Field label={tr.tripPurpose}>
          <Input value={state.purpose} onChange={v => setState({...state, purpose: v})} placeholder={tr.tripPurposePlaceholder}/>
        </Field>
      </div>
      <label style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 32, cursor: "pointer" }}>
        <input type="checkbox" checked={!!state.marketingOptIn} onChange={e => setState({...state, marketingOptIn: e.target.checked})}
          style={{ marginTop: 3, flexShrink: 0, width: 16, height: 16, accentColor: "#1568be" }}/>
        <span style={{ font: '300 14px/1.55 "Inter", sans-serif', color: "#6b6b6b" }}>
          {tr.marketingOptIn} <em style={{ fontStyle: "normal", color: "#9b9b9b" }}>{tr.optional}</em>
        </span>
      </label>
      <StepFooter onBack={onBack} onNext={onNext} nextLabel={tr.continueUploadDocs} disabled={!valid}/>
    </StepShell>
  );
}

/* ---------- 3. Documents ---------- */
function StepDocs({ state, setState, onNext, onBack }) {
  const isMobile = useWindowWidth() < 768;
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang];
  const docs = [
    { id: "license", t: tr.driverLicense, s: tr.driverLicenseHint },
    { id: "insurance", t: tr.insuranceCard, s: tr.insuranceCardHint },
  ];
  const valid = docs.every(d => state.docs?.[d.id] && state.docs[d.id].status !== "uploading");

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
    return (bytes / 1024 / 1024).toFixed(1) + " MB";
  }

  function handleFile(id, e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert("That file is over 10 MB. Please pick a smaller file.");
      e.target.value = "";
      return;
    }

    // Mark as uploading immediately so the user sees feedback
    setState(s => ({
      ...s,
      docs: { ...(s.docs || {}), [id]: { name: file.name, size: formatSize(file.size), type: file.type, status: "uploading" } },
    }));

    // Read file as base64 and upload to Supabase Storage via our function
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target.result.split(",")[1];
      try {
        const res = await fetch("/.netlify/functions/upload-doc", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            file: base64,
            filename: file.name,
            mimeType: file.type || "application/octet-stream",
            docId: id,
            sessionId: state.sessionId,
          }),
        });
        const result = await res.json();
        if (result.path) {
          setState(s => ({
            ...s,
            docs: { ...(s.docs || {}), [id]: { name: file.name, size: formatSize(file.size), type: file.type, status: "uploaded" } },
            docPaths: { ...(s.docPaths || {}), [id]: result.path },
          }));
        } else {
          // Upload failed — still mark as "uploaded" so checkout isn't blocked,
          // but note the failure so the backend knows docs may be missing.
          setState(s => ({
            ...s,
            docs: { ...(s.docs || {}), [id]: { name: file.name, size: formatSize(file.size), type: file.type, status: "uploaded" } },
          }));
          console.warn("Doc upload failed:", result.error);
        }
      } catch {
        setState(s => ({
          ...s,
          docs: { ...(s.docs || {}), [id]: { name: file.name, size: formatSize(file.size), type: file.type, status: "uploaded" } },
        }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function triggerPick(id) {
    const el = document.getElementById(`tvr-upload-${id}`);
    if (el) el.click();
  }

  return (
    <StepShell title={tr.step3Title} kicker={tr.step3Kicker}>
      <div style={{ display: "grid", gap: 16, marginBottom: 32 }}>
        {docs.map(d => {
          const f = state.docs?.[d.id];
          return (
            <div key={d.id}
              onClick={isMobile ? () => triggerPick(d.id) : undefined}
              style={{
                border: f ? "1px solid #e6e6e6" : "1px dashed #cccccc",
                background: f ? "#fff" : "#f4f6f9",
                padding: 22, display: "flex", gap: 16, alignItems: "center",
                cursor: isMobile ? "pointer" : "default",
              }}>
              <input
                id={`tvr-upload-${d.id}`}
                type="file"
                accept="image/*,application/pdf"
                style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
                onChange={(e) => handleFile(d.id, e)}
              />
              <div style={{ width: 44, height: 44, border: "1px solid " + (f ? "#22c55e" : "#cccccc"), background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {f ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="square"><polyline points="20 6 9 17 4 12"/></svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1568be" strokeWidth="1.5" strokeLinecap="square"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
                <div style={{ font: '700 16px/1.4 "Inter", sans-serif', color: "#262626", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.t}</div>
                <div style={{ font: '300 13px/1.5 "Inter", sans-serif', color: "#6b6b6b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {f ? <><span style={{ color: "#262626", fontWeight: 700 }}>{f.name}</span> · {f.size} · <span style={{ color: f.status === "uploading" ? "#b88017" : "#22c55e", fontWeight: 700 }}>{f.status === "uploading" ? tr.uploading : tr.uploaded}</span></> : (isMobile ? (f ? tr.tapReplace : tr.tapUpload) : d.s)}
                </div>
              </div>
              {!isMobile && (f ? (
                <BkButton variant="ghost" onClick={() => triggerPick(d.id)}>{tr.replace}</BkButton>
              ) : (
                <BkButton variant="secondary" onClick={() => triggerPick(d.id)}>{tr.upload}</BkButton>
              ))}
            </div>
          );
        })}
      </div>
      <div style={{ padding: 16, background: "#f4f6f9", borderLeft: "2px solid #1568be", marginBottom: 32 }}>
        <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626", marginBottom: 8 }}>{tr.privacyTitle}</div>
        <div style={{ font: '300 13px/1.55 "Inter", sans-serif', color: "#3c3c3c" }}>
          {tr.privacyText}
        </div>
      </div>
      <StepFooter onBack={onBack} onNext={onNext} nextLabel={tr.continueAgreement} disabled={!valid}/>
    </StepShell>
  );
}

/* ---------- 2+3 combined: Customer Info & Documents ---------- */
function StepCustomerDocs({ state, setState, onNext, onBack }) {
  const isMobile = useWindowWidth() < 768;
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang];

  // ── Return customer login ──
  const [loginOpen,    setLoginOpen]    = React.useState(false);
  const [loginEmail,   setLoginEmail]   = React.useState("");
  const [loginPass,    setLoginPass]    = React.useState("");
  const [loginStatus,  setLoginStatus]  = React.useState("idle"); // idle | loading | success | error
  const [loginError,   setLoginError]   = React.useState("");
  const [addressKey,   setAddressKey]   = React.useState(0); // incremented on login to force re-mount

  async function handleLogin() {
    if (!loginEmail || !loginPass) return;
    setLoginStatus("loading"); setLoginError("");
    try {
      const res  = await fetch("/.netlify/functions/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) { setLoginStatus("error"); setLoginError(data.error || tr.invalidCredentials); return; }
      setState(s => ({ ...s, name: data.name, email: loginEmail, phone: data.phone, address: data.address, city: data.city, stateZip: data.stateZip, tow: data.tow, hitch: data.hitch, brakeController: data.brakeController }));
      setAddressKey(k => k + 1);
      setLoginStatus("success");
    } catch {
      setLoginStatus("error"); setLoginError(tr.networkError);
    }
  }

  const docs = [
    { id: "license",   t: tr.driverLicense,  s: tr.driverLicenseHint },
    { id: "insurance", t: tr.insuranceCard,   s: tr.insuranceCardHint },
  ];

  const noTow2 = !!TRAILERS[state.trailerId]?.noTow;
  const towValid2 = state.towYear && state.towMake && state.towModel && state.towEngine;
  const customerValid = state.name && state.email && state.phone && state.address &&
    (noTow2 || (towValid2 && state.hitch && state.brakeController));
  function setTowPart2(key, val) {
    setState(s => {
      const updated = { ...s, [key]: val };
      updated.tow = [updated.towYear, updated.towMake, updated.towModel, updated.towEngine].filter(Boolean).join(" ");
      return updated;
    });
  }
  const docsValid     = docs.every(d => state.docs?.[d.id] && state.docs[d.id].status !== "uploading");
  const valid         = customerValid && docsValid;

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
    return (bytes / 1024 / 1024).toFixed(1) + " MB";
  }

  function handleFile(id, e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert("That file is over 10 MB. Please pick a smaller file.");
      e.target.value = "";
      return;
    }
    setState(s => ({
      ...s,
      docs: { ...(s.docs || {}), [id]: { name: file.name, size: formatSize(file.size), type: file.type, status: "uploading" } },
    }));
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target.result.split(",")[1];
      try {
        const res = await fetch("/.netlify/functions/upload-doc", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ file: base64, filename: file.name, mimeType: file.type || "application/octet-stream", docId: id, sessionId: state.sessionId }),
        });
        const result = await res.json();
        setState(s => ({
          ...s,
          docs:     { ...(s.docs || {}),     [id]: { name: file.name, size: formatSize(file.size), type: file.type, status: "uploaded" } },
          docPaths: { ...(s.docPaths || {}), [id]: result.path || "" },
        }));
      } catch {
        setState(s => ({
          ...s,
          docs: { ...(s.docs || {}), [id]: { name: file.name, size: formatSize(file.size), type: file.type, status: "uploaded" } },
        }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function triggerPick(id) {
    const el = document.getElementById(`tvr-upload2-${id}`);
    if (el) el.click();
  }

  return (
    <StepShell title={tr.step23Title} kicker={tr.step23Kicker}>
      {/* ── Return customer login ── */}
      {loginStatus === "success" ? (
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", background: "#f0fdf4", borderLeft: "4px solid #22c55e", marginBottom: 28 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="square"><polyline points="20 6 9 17 4 12"/></svg>
          <span style={{ font: '300 14px/1.4 "Inter", sans-serif', color: "#3c3c3c" }}>
            <strong style={{ fontWeight: 700, color: "#262626" }}>{tr.signedIn}</strong> {tr.signedInDesc}
          </span>
        </div>
      ) : (
        <div style={{ marginBottom: 28, padding: 20, background: "#f4f6f9", borderLeft: "3px solid #1568be" }}>
          {!loginOpen ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ font: '300 14px/1.55 "Inter", sans-serif', color: "#6b6b6b" }}>{tr.returningCustomer}</span>
              <button onClick={() => setLoginOpen(true)} style={{ background: "none", border: 0, padding: 0, cursor: "pointer", font: '700 13px/1 "Inter", sans-serif', color: "#1568be", letterSpacing: "0.3px" }}>
                {tr.signInPrefill}
              </button>
            </div>
          ) : (
            <div>
              <div style={{ font: '700 13px/1 "Inter", sans-serif', color: "#262626", marginBottom: 14, letterSpacing: "0.3px" }}>{tr.signInTitle}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input type="email" placeholder={tr.emailPlaceholder} value={loginEmail} onChange={e => { setLoginEmail(e.target.value); setLoginError(""); }}
                  style={{ flex: 1, minWidth: 160, height: 44, padding: "0 12px", border: "1px solid #e6e6e6", background: "#fff", font: '300 16px/1 "Inter", sans-serif', outline: "none" }}
                  onFocus={e => e.target.style.borderColor = "#262626"} onBlur={e => e.target.style.borderColor = "#e6e6e6"}
                  onKeyDown={e => e.key === "Enter" && handleLogin()}/>
                <input type="password" placeholder={tr.passwordPlaceholder} value={loginPass} onChange={e => { setLoginPass(e.target.value); setLoginError(""); }}
                  style={{ flex: 1, minWidth: 140, height: 44, padding: "0 12px", border: "1px solid #e6e6e6", background: "#fff", font: '300 16px/1 "Inter", sans-serif', outline: "none" }}
                  onFocus={e => e.target.style.borderColor = "#262626"} onBlur={e => e.target.style.borderColor = "#e6e6e6"}
                  onKeyDown={e => e.key === "Enter" && handleLogin()}/>
                <BkButton onClick={handleLogin} disabled={loginStatus === "loading"}>
                  {loginStatus === "loading" ? tr.signingIn : tr.signIn}
                </BkButton>
              </div>
              {loginError && <div style={{ font: '300 13px/1.4 "Inter", sans-serif', color: "#b5212b", marginTop: 8 }}>{loginError}</div>}
              <button onClick={() => setLoginOpen(false)} style={{ background: "none", border: 0, padding: 0, marginTop: 10, cursor: "pointer", font: '300 12px/1 "Inter", sans-serif', color: "#9b9b9b" }}>{tr.cancel}</button>
            </div>
          )}
        </div>
      )}

      {/* ── Customer fields ── */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 16 : 20, marginBottom: isMobile ? 24 : 32 }}>
        <Field label={tr.fullName} hint={tr.fullNameHint}>
          <Input value={state.name} onChange={v => setState({...state, name: v})} placeholder="Walker Boyd" autoComplete="name"/>
        </Field>
        <Field label={tr.email}>
          <Input type="email" value={state.email} onChange={v => setState({...state, email: v})} placeholder="you@email.com" autoComplete="email"/>
        </Field>
        <Field label={tr.phone}>
          <Input type="tel" value={state.phone} onChange={v => setState({...state, phone: v})} placeholder="(423) 555-0100" autoComplete="tel"/>
        </Field>
        <Field label={tr.address} style={{ gridColumn: isMobile ? "1" : "1 / -1" }}>
          <AddressAutocomplete key={addressKey} state={state} setState={setState}/>
        </Field>
        {!noTow2 && <>
          <Field label={tr.towYear}><Input value={state.towYear||""} onChange={v => setTowPart2("towYear", v)} placeholder={tr.towYearPlaceholder}/></Field>
          <Field label={tr.towMake}><Input value={state.towMake||""} onChange={v => setTowPart2("towMake", v)} placeholder={tr.towMakePlaceholder}/></Field>
          <Field label={tr.towModel}><Input value={state.towModel||""} onChange={v => setTowPart2("towModel", v)} placeholder={tr.towModelPlaceholder}/></Field>
          <Field label={tr.towEngine} hint={tr.towVehicleHint}><Input value={state.towEngine||""} onChange={v => setTowPart2("towEngine", v)} placeholder={tr.towEnginePlaceholder}/></Field>
        </>}
        {!noTow2 && <Field label={tr.hitchQuestion} hint={tr.hitchHint}>
          <Select value={state.hitch} onChange={v => setState({...state, hitch: v})}
            options={[{value: "Yes — I have the right hitch ball", label: tr.hitchYes}, {value: "No — I will use TVR's", label: tr.hitchNo}]}/>
        </Field>}
        {!noTow2 && <Field label={tr.brakeQuestion} hint={tr.brakeHint}>
          <Select value={state.brakeController || ""} onChange={v => setState({...state, brakeController: v})}
            options={[{value: "Yes — 7-way plug & built-in brake controller", label: tr.brakeYes}, {value: "No — 7-way plug, no built-in brake controller", label: tr.brakeNo}]}/>
        </Field>}
        <Field label={tr.tripPurpose}>
          <Input value={state.purpose} onChange={v => setState({...state, purpose: v})} placeholder={tr.tripPurposePlaceholder}/>
        </Field>
      </div>
      <label style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 32, cursor: "pointer" }}>
        <input type="checkbox" checked={!!state.marketingOptIn} onChange={e => setState({...state, marketingOptIn: e.target.checked})}
          style={{ marginTop: 3, flexShrink: 0, width: 16, height: 16, accentColor: "#1568be" }}/>
        <span style={{ font: '300 14px/1.55 "Inter", sans-serif', color: "#6b6b6b" }}>
          {tr.marketingOptIn} <em style={{ fontStyle: "normal", color: "#9b9b9b" }}>{tr.optional}</em>
        </span>
      </label>

      {/* ── Documents ── */}
      <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "2px", textTransform: "uppercase", color: "#1568be", marginBottom: 16 }}>{tr.documentsSection}</div>
      <div style={{ display: "grid", gap: 16, marginBottom: 24 }}>
        {docs.map(d => {
          const f = state.docs?.[d.id];
          return (
            <div key={d.id}
              onClick={isMobile ? () => triggerPick(d.id) : undefined}
              style={{ border: f ? "1px solid #e6e6e6" : "1px dashed #cccccc", background: f ? "#fff" : "#f4f6f9", padding: 22, display: "flex", gap: 16, alignItems: "center", cursor: isMobile ? "pointer" : "default" }}>
              <input id={`tvr-upload2-${d.id}`} type="file" accept="image/*,application/pdf"
                style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
                onChange={(e) => handleFile(d.id, e)}/>
              <div style={{ width: 44, height: 44, border: "1px solid " + (f ? "#22c55e" : "#cccccc"), background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {f ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="square"><polyline points="20 6 9 17 4 12"/></svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1568be" strokeWidth="1.5" strokeLinecap="square"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
                <div style={{ font: '700 16px/1.4 "Inter", sans-serif', color: "#262626", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.t}</div>
                <div style={{ font: '300 13px/1.5 "Inter", sans-serif', color: "#6b6b6b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {f ? <><span style={{ color: "#262626", fontWeight: 700 }}>{f.name}</span> · {f.size} · <span style={{ color: f.status === "uploading" ? "#b88017" : "#22c55e", fontWeight: 700 }}>{f.status === "uploading" ? tr.uploading : tr.uploaded}</span></> : (isMobile ? (f ? tr.tapReplace : tr.tapUpload) : d.s)}
                </div>
              </div>
              {!isMobile && (f ? (
                <BkButton variant="ghost" onClick={() => triggerPick(d.id)}>{tr.replace}</BkButton>
              ) : (
                <BkButton variant="secondary" onClick={() => triggerPick(d.id)}>{tr.upload}</BkButton>
              ))}
            </div>
          );
        })}
      </div>
      <div style={{ padding: 16, background: "#f4f6f9", borderLeft: "2px solid #1568be", marginBottom: 32 }}>
        <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626", marginBottom: 8 }}>{tr.privacyTitle}</div>
        <div style={{ font: '300 13px/1.55 "Inter", sans-serif', color: "#3c3c3c" }}>
          {tr.privacyTextShort}
        </div>
      </div>
      <StepFooter onBack={onBack} onNext={onNext} nextLabel={tr.continueAgreement} disabled={!valid}/>
    </StepShell>
  );
}

/* ---------- (Coverage step removed — customer brings their own insurance) ---------- */

/* ---------- 5. Agreement ---------- */
function StepAgreement({ state, setState, onNext, onBack }) {
  const isMobile = useWindowWidth() < 640;
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang];
  const [scrolledThrough, setScrolledThrough] = React.useState(false);
  const valid = scrolledThrough && state.signature && state.signature.trim().length > 2 && state.agreed;
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  function handleAgreementScroll(e) {
    const el = e.target;
    if (!scrolledThrough && el.scrollTop + el.clientHeight >= el.scrollHeight - 20) {
      setScrolledThrough(true);
    }
  }

  return (
    <StepShell title={tr.step4Title} kicker={tr.step4Kicker}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <p style={{ font: '300 14px/1.55 "Inter", sans-serif', color: "#3c3c3c", margin: 0, maxWidth: 480 }}>
          {tr.agreementIntro}
        </p>
        <a href="assets/TVR-Rental-Agreement.pdf" target="_blank" rel="noopener" style={{ font: '700 12px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#1568be", display: "inline-flex", alignItems: "center", gap: 6 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          {tr.downloadPDF}
        </a>
      </div>

      {tr.agreementNote && (
        <div style={{ padding: "12px 16px", background: "#fff8e6", borderLeft: "3px solid #b88017", marginBottom: 16, font: '400 13px/1.5 "Inter", sans-serif', color: "#7a5500" }}>
          {tr.agreementNote}
        </div>
      )}

      <div style={{ border: "1px solid #cccccc", marginBottom: 24, background: "#fff" }}>
        <div style={{ background: "#f4f6f9", borderBottom: "1px solid #e6e6e6", padding: "14px 24px", display: "flex", justifyContent: "space-between" }}>
          <span style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626" }}>{tr.agreementTitle}</span>
          <span style={{ font: '400 11px/1 "Inter", sans-serif', color: "#6b6b6b", letterSpacing: "0.5px" }}>v 1.0 · {today}</span>
        </div>
        <div style={{ padding: 28, maxHeight: 360, overflowY: "auto" }} onScroll={handleAgreementScroll}>
          {[
            ["§1. Definitions", "Agreement means this form and all rental documents. You/your/renter means the customer, authorized renter, and anyone responsible for charges. All persons included as you/your are signing to agree jointly and separately to all obligations, terms, conditions, and amounts owed under this Agreement. We/us/our means Tennessee Valley Rentals LLC. Authorized Driver means only drivers approved on this Agreement. Trailer means the non-motorized trailer rented or any substitutes. Loss of Use means our lost rental time during repair or replacement, calculated at the daily rental rate. Diminished Value means any reduction in value after damage or loss."],
            ["§2. Rental, Indemnity and Warranties", "This is a trailer rental contract. We may repossess the trailer at any time and without prior notice to the extent permitted by law, if it is abandoned, overdue, or used in violation of law or this Agreement. You agree to indemnify and hold us harmless from claims, liability, costs, and attorney fees arising from this rental or your use of the trailer. The trailer is rented as-is, with no express, implied, or apparent warranties, including merchantability or fitness for particular purpose."],
            ["§3. Condition and Return", "You must return the trailer to the agreed location by the agreed date and time, in the same condition received except ordinary wear. It is your responsibility before departure to inspect the trailer for its safety and condition until you accept it or report issues. Replacement equipment may be at our prior approval."],
            ["§4. Damage, Loss, Theft and Reporting", "You are responsible for all damage to, loss of, or theft of the trailer and equipment, whether or not you are at fault, including weather, road conditions, vandalism, recovery, storage, Loss of Use, Diminished Value, missing equipment, and reasonable administrative expenses. If the trailer is lost, stolen, not returned, not repaired, or we reasonably elect not to repair, you are responsible for the trailer actual cash value, replacement cost, or remaining financial loss. You must report accidents, theft, damage, or loss to us and police within 24 hours."],
            ["§5. Equipment / Replacement Cost", "You acknowledge receiving the listed equipment and replacement costs. If any listed item is lost, stolen, damaged, or not returned, you agree to pay the listed replacement cost, or cost of actual repair or replacement, whichever is greater. You had an opportunity to inspect the trailer, tires, hitch, lights, and equipment before accepting it."],
            ["§6. Tow Vehicle and Cargo Responsibility", "You are solely responsible for confirming that your tow vehicle is legally and mechanically capable of towing the trailer and load. You are solely responsible for safe loading, weight distribution, balancing, and securing all cargo."],
            ["§7. Prohibited Uses", "Prohibited uses include: transporting hazardous, dangerous, or illegal materials; transporting people; driving under the influence; use by anyone not listed as an Authorized Driver; false or misleading info at reservation; use outside the continental United States; overloading; towing under/through insufficient clearance; continued use when damage is likely; damage from misuse; or intent to criminally conceal, confiscate, or modify the trailer without written permission."],
            ["§8. Charges", "You agree to pay on demand all amounts due, including rental time, taxes, traffic/toll/parking/camera citations, towing, storage, recovery, collection costs, attorney fees, 5% late payment fee if applicable, and a cleaning fee up to $500 if returned substantially less clean than rented. If we pay a toll or citation for you, a $100 administrative fee may apply to each charge. Early returns do not create a refund unless agreed in writing."],
            ["§9. Deposit and Payment Authorization", "We may apply your deposit to any amounts owed, including our reasonable estimate of damages, administrative costs, Loss of Use, storage, and any other applicable charges. You authorize us to charge your card or payment method on file for amounts owed under this Agreement, including charges discovered after return, subject to your right to dispute them through legal routes."],
            ["§10. Late Return", "The trailer must be returned by the agreed check-in date and time. Late returns are charged at the daily rental rate for each additional day or partial day, plus documented loss, expense, or reservation impact. If the trailer is overdue and we cannot obtain prompt return, we may seek recovery at your expense."],
            ["§11. Cancellation, Rescheduling, No-Show", "Cancellations, rescheduling, and no-shows are governed by the booking terms provided at reservation. Unless different written terms apply, deposits or prepaid amounts may be applied to late cancellation or rescheduling fees rather than another customer. Cancellations made less than 24 hours before the scheduled rental start time may be subject to a $25 late cancellation fee. No-shows may result in forfeiture of any deposit or prepaid amounts."],
            ["§12. GPS Tracking", "For security, recovery, and fleet management, the trailer may have GPS or other tracking technology. You consent to tracking during the rental period and agree not to remove, tamper with, disable, or obscure any device."],
            ["§13. Insurance", "You represent that you have valid automobile liability insurance and any required coverage for towing and using the trailer. You are responsible for confirming coverage. Providing insurance information does not mean we verified coverage or accepted responsibility for any loss."],
            ["§14. Modifications / Entire Agreement", "No item can be waived or modified except in writing signed by both parties. This Agreement is the entire agreement between you and us regarding this rental, and all prior representations or agreements are merged into it."],
            ["§15. Waiver and Severability", "Our waiver of any breach is not a waiver of any additional breach or future performance. Accepting payment or not exercising a right does not waive any provision. You release us from consequential, special, or punitive damages related to this rental or reservation. If any provision is void or unenforceable, the remaining provisions stay valid and enforceable."],
            ["§16. Governing Law and Venue", "This Agreement is governed by Tennessee law. Any claim or dispute related to this Agreement shall be handled in the appropriate Tennessee court in the county where Tennessee Valley Rentals LLC principally operates, unless applicable law requires otherwise."],
            ["§17. Required Photos", "The renter is responsible for submitting clear before-rental and after-rental photos of the trailer and included equipment as requested by TVR. Photos should show the trailer's general condition, tires, lights, coupler, safety chains, jack, ramps/doors/gate, straps, tools, spare tire, and any existing damage. Failure to submit required before and after photos may delay deposit return and may result in partial or full forfeiture of the deposit if TVR cannot reasonably verify the trailer's condition at check-out or return."],
            ["§18. Age Requirement", "Renter must be at least 25 years of age at the time of rental. We reserve the right to refuse rental to anyone who does not meet this requirement. By signing, you confirm that you are 25 years of age or older."],
            ["§19. Acknowledgment", "By signing, you confirm that the information provided is accurate, you have read and reviewed this Agreement, you had the opportunity to ask questions before signing, and you agree to be bound by its terms."],
          ].map(([h, b], i) => (
            <div key={i} style={{ marginBottom: 20 }}>
              <div style={{ font: '700 14px/1.4 "Inter", sans-serif', color: "#262626", marginBottom: 6 }}>{h}</div>
              <p style={{ font: '300 14px/1.6 "Inter", sans-serif', color: "#3c3c3c", margin: 0 }}>{b}</p>
            </div>
          ))}
        </div>
      </div>

      {!scrolledThrough && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", background: "#fff8e6", borderLeft: "3px solid #b88017", marginBottom: 24, font: '400 13px/1.4 "Inter", sans-serif', color: "#7a5500" }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
          {tr.scrollToUnlock}
        </div>
      )}

      {/* Signature block — contract-grade */}
      <div style={{ border: "1px solid #e6e6e6", padding: 24, background: "#f4f6f9", opacity: scrolledThrough ? 1 : 0.4, pointerEvents: scrolledThrough ? "auto" : "none" }}>
        <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626", marginBottom: 16 }}>{tr.signatureLabel}</div>
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr auto 1fr", gap: 24, alignItems: "end", paddingBottom: 8 }}>
          <div>
            <input value={state.signature || ""} onChange={e => setState({...state, signature: e.target.value})} placeholder={state.name || tr.signaturePlaceholder}
              style={{
                width: "100%", height: 48, padding: "0 0 6px 0",
                background: "transparent", color: state.signature ? "#1568be" : "#9a9a9a",
                border: 0, borderBottom: "1px solid #262626", borderRadius: 0,
                font: state.signature ? '700 24px/1 "Brush Script MT", "Comic Sans MS", cursive' : '300 16px/1 "Inter", sans-serif',
                outline: "none",
              }}/>
            <div style={{ font: '700 9px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginTop: 8 }}>{tr.signedBy}</div>
          </div>
          <div style={{ width: 32 }}/>
          <div>
            <div style={{ height: 48, display: "flex", alignItems: "flex-end", paddingBottom: 6, font: '300 16px/1 "Inter", sans-serif', color: "#262626", borderBottom: "1px solid #262626" }}>{today}</div>
            <div style={{ font: '700 9px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginTop: 8 }}>{tr.dateLabel}</div>
          </div>
        </div>
      </div>

      <label style={{ display: "flex", alignItems: "flex-start", gap: 12, marginTop: 24, cursor: scrolledThrough ? "pointer" : "not-allowed", opacity: scrolledThrough ? 1 : 0.4, pointerEvents: scrolledThrough ? "auto" : "none" }}>
        <input type="checkbox" checked={!!state.agreed} onChange={e => setState({...state, agreed: e.target.checked})} style={{ width: 18, height: 18, accentColor: "#1568be", marginTop: 2 }}/>
        <span style={{ font: '300 14px/1.55 "Inter", sans-serif', color: "#3c3c3c" }}>
          {tr.agreementCheckbox}
        </span>
      </label>

      <div style={{ marginTop: 32 }}><StepFooter onBack={onBack} onNext={onNext} nextLabel={tr.continuePayment} disabled={!valid}/></div>
    </StepShell>
  );
}

/* ---------- 6. Payment ---------- */
/* ---------- 6. Payment (Stripe Elements) ----------
   Real Stripe.js integration. The card form is the official Stripe Element,
   so the card data never touches our state — Stripe tokenizes it directly.
   For real charging, replace the simulated success in handlePay() with a
   fetch() to your backend that creates+confirms a PaymentIntent. */
function StepPayment({ state, setState, onNext, onBack }) {
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang];
  const cardMountRef     = React.useRef(null);
  const stripeRef        = React.useRef(null);
  const cardElementRef   = React.useRef(null);
  const [stripeReady,  setStripeReady]  = React.useState(false);
  const [cardComplete, setCardComplete] = React.useState(false);
  const [cardError,    setCardError]    = React.useState(null);
  const [processing,   setProcessing]   = React.useState(false);

  // Save partial booking on mount so abandoned sessions can be followed up
  React.useEffect(() => {
    if (!state.email) return;
    const fleet = window.TVR_CONTENT?.fleet || [];
    const trailerName = (fleet.find(t => t.id === state.trailerId) || {}).name || state.trailerId;
    fetch("/.netlify/functions/partial-booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        trailerId:   state.trailerId,
        trailerName,
        name:        state.name,
        email:       state.email,
        phone:       state.phone,
        pickup:      state.pickup,
        dropoff:     state.dropoff,
        days:        state.days,
      }),
    }).catch(() => {});
  }, []);

  // Mount the Stripe Card Element once Stripe.js has loaded.
  React.useEffect(() => {
    let cancelled = false;
    function tryMount() {
      if (cancelled) return;
      if (!window.Stripe || !cardMountRef.current) {
        // Stripe.js loads from an external CDN — poll briefly until it's ready.
        setTimeout(tryMount, 100);
        return;
      }
      const stripe = window.Stripe(window.TVR_STRIPE_KEY);
      const elements = stripe.elements();
      const card = elements.create("card", {
        hidePostalCode: false,
        style: {
          base: {
            fontSize:   "16px",
            fontFamily: '"Inter", system-ui, sans-serif',
            fontWeight: "300",
            color:      "#262626",
            lineHeight: "48px",
            "::placeholder": { color: "#9a9a9a" },
            iconColor:  "#1568be",
          },
          invalid: { color: "#dc2626", iconColor: "#dc2626" },
        },
      });
      card.mount(cardMountRef.current);
      card.on("change", (event) => {
        setCardError(event.error ? event.error.message : null);
        setCardComplete(!!event.complete);
      });
      stripeRef.current      = stripe;
      cardElementRef.current = card;
      setStripeReady(true);
    }
    tryMount();
    return () => {
      cancelled = true;
      if (cardElementRef.current) {
        try { cardElementRef.current.destroy(); } catch (e) {}
        cardElementRef.current = null;
      }
    };
  }, []);

  // Full charge breakdown: rental + tax + deposit
  const trailer = TRAILERS[state.trailerId];
  const fleet   = (window.TVR_CONTENT && window.TVR_CONTENT.fleet) || [];
  const fleetT  = fleet.find(x => x.id === state.trailerId);
  const days          = state.days || 1;
  const baseRental    = trailer ? calcRental(trailer, days) : 0;
  const depositAmount = fleetT?.deposit || 200;

  const [couponCode,    setCouponCode]    = React.useState("");
  const [couponOpen,    setCouponOpen]    = React.useState(false);
  const [coupon,        setCoupon]        = React.useState(null); // { type: "free" } | { type: "percent", percent }
  const [couponError,   setCouponError]   = React.useState(null);
  const [couponLoading, setCouponLoading] = React.useState(false);

  const couponApplied = coupon?.type === "free";
  // 10%-style coupons only ever discount the rental line — tax is computed
  // on the discounted rental, and the deposit is never touched.
  const brakeControllerFee = state.brakeController === "No — 7-way plug, no built-in brake controller" ? 10 : 0;
  const rentalAmount = (coupon?.type === "percent" ? Math.round(baseRental * (1 - coupon.percent / 100)) : baseRental) + brakeControllerFee;
  const taxAmount    = Math.round(rentalAmount * 0.0925);
  const totalAmount  = rentalAmount + taxAmount + depositAmount;

  const chargeTotal = couponApplied ? 0 : totalAmount;

  async function applyCoupon() {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError(null);
    try {
      const res = await fetch("/.netlify/functions/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "coupon", code: couponCode.trim(), days }),
      });
      const result = await res.json();
      if (result.valid) {
        setCoupon(result.type === "percent" ? { type: "percent", percent: result.percent } : { type: "free" });
      } else {
        setCouponError(result.reason === "multi-day-required" ? tr.couponMultiDayError : tr.couponInvalidError);
        setCoupon(null);
      }
    } catch {
      setCouponError(tr.couponValidateError);
    } finally {
      setCouponLoading(false);
    }
  }

  const valid = couponApplied ? !processing : (stripeReady && cardComplete && !processing);

  async function handlePay() {
    const stripe = stripeRef.current;
    const card   = cardElementRef.current;
    if (!stripe || !card) return;

    // Final availability re-check (handles same-browser tab races; a real
    // backend would do this server-side as the authoritative check).
    const c = Bookings.conflict(state.trailerId, state.pickup, state.dropoff);
    if (c) {
      alert(`Those dates were just booked (${fmtDate(c.pickup)} – ${fmtDate(c.dropoff)}). Please pick different dates.`);
      return;
    }

    setProcessing(true);
    setCardError(null);

    // ── Stripe tokenization ─────────────────────────────────────────────
    // This is the real call. Stripe validates the card and returns a
    // PaymentMethod id (pm_…) that represents the saved card. Nothing has
    // been charged yet — that requires a backend.
    const { paymentMethod, error } = await stripe.createPaymentMethod({
      type: "card",
      card,
      billing_details: { name: state.name || state.cardName || "" },
    });
    if (error) {
      setCardError(error.message);
      setProcessing(false);
      return;
    }

    // ── Send to backend: conflict re-check + real Stripe charge + save to DB ──
    let bookingId;
    try {
      const res = await fetch("/.netlify/functions/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "book",
          trailerId: state.trailerId,
          trailerName: (window.TVR_CONTENT?.fleet || []).find(x => x.id === state.trailerId)?.name,
          pickup: state.pickup,
          dropoff: state.dropoff,
          days: state.days,
          paymentMethodId: paymentMethod.id,
          rentalAmount: baseRental,
          taxAmount,
          depositAmount,
          totalAmount: chargeTotal,
          couponCode: couponCode.trim() || undefined,
          sessionId: state.sessionId,
          docPaths: state.docPaths || {},
          customer: {
            name: state.name,
            email: state.email,
            phone: state.phone,
            address: state.address,
            city: state.city,
            stateZip: state.stateZip,
            dlNumber: state.dlNumber,
            towPlate: state.towPlate,
            insuranceCompany: state.insuranceCompany,
            policyNumber: state.policyNumber,
            tow: state.tow,
            hitch: state.hitch,
            brakeController: state.brakeController,
            purpose: state.purpose,
            pickupNote: [`Pickup ${fmtTime(state.pickupTime || DEFAULT_PICKUP_TIME)} · Return ${fmtTime(state.dropoffTime || DEFAULT_PICKUP_TIME)}`, state.pickupNote].filter(Boolean).join(" — "),
            signature: state.signature,
            marketingOptIn: !!state.marketingOptIn,
          },
        }),
      });
      const result = await res.json();
      if (!result.success) {
        setCardError(result.error || "Booking failed. Please try again.");
        setProcessing(false);
        return;
      }
      bookingId = result.bookingId;
    } catch (fetchErr) {
      // No backend (local / prototype mode) — fall back to localStorage only.
      console.warn("No backend available, saving locally:", fetchErr);
      bookingId = "TVR-" + Date.now().toString(36).toUpperCase();
    }

    // Also record locally so conflict display stays accurate in this browser.
    Bookings.add(state.trailerId, {
      id: bookingId,
      pickup: state.pickup,
      dropoff: state.dropoff,
      name: state.name || "",
      bookedAt: new Date().toISOString(),
    });
    setProcessing(false);
    setState(s => ({...s, bookingId}));
    window.location.href = "/booking-confirmed";
  }

  async function handleFreeBook() {
    setProcessing(true);
    setCardError(null);
    let bookingId;
    try {
      const res = await fetch("/.netlify/functions/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "book",
          trailerId: state.trailerId,
          trailerName: (window.TVR_CONTENT?.fleet || []).find(x => x.id === state.trailerId)?.name,
          pickup: state.pickup,
          dropoff: state.dropoff,
          days: state.days,
          paymentMethodId: "COUPON-FREE",
          rentalAmount: baseRental,
          taxAmount,
          depositAmount,
          totalAmount: 0,
          couponCode: couponCode.trim(),
          sessionId: state.sessionId,
          docPaths: state.docPaths || {},
          customer: {
            name: state.name,
            email: state.email,
            phone: state.phone,
            address: state.address,
            city: state.city,
            stateZip: state.stateZip,
            dlNumber: state.dlNumber,
            towPlate: state.towPlate,
            insuranceCompany: state.insuranceCompany,
            policyNumber: state.policyNumber,
            tow: state.tow,
            hitch: state.hitch,
            brakeController: state.brakeController,
            purpose: state.purpose,
            pickupNote: [`Pickup ${fmtTime(state.pickupTime || DEFAULT_PICKUP_TIME)} · Return ${fmtTime(state.dropoffTime || DEFAULT_PICKUP_TIME)}`, state.pickupNote].filter(Boolean).join(" — "),
            signature: state.signature,
            marketingOptIn: !!state.marketingOptIn,
          },
        }),
      });
      const result = await res.json();
      if (!result.success) {
        setCardError(result.error || "Booking failed. Please try again.");
        setProcessing(false);
        return;
      }
      bookingId = result.bookingId;
    } catch (fetchErr) {
      bookingId = "TVR-" + Date.now().toString(36).toUpperCase();
    }
    Bookings.add(state.trailerId, {
      id: bookingId,
      pickup: state.pickup,
      dropoff: state.dropoff,
      name: state.name || "",
      bookedAt: new Date().toISOString(),
    });
    setProcessing(false);
    setState(s => ({...s, bookingId}));
    window.location.href = "/booking-confirmed";
  }

  return (
    <StepShell title={tr.step6Title} kicker={tr.step6Kicker}>
      {/* TEST-MODE banner — visible whenever a pk_test_ key is in use. */}
      {window.TVR_STRIPE_KEY?.startsWith("pk_test_") && (
        <div style={{ padding: "12px 16px", background: "#fff8e6", borderLeft: "3px solid #b88017", marginBottom: 24, display: "flex", gap: 12, alignItems: "flex-start" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b88017" strokeWidth="2" style={{ flexShrink: 0, marginTop: 2 }}><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <div>
            <div style={{ font: '700 12px/1.3 "Inter", sans-serif', color: "#262626", letterSpacing: "0.5px", textTransform: "uppercase" }}>{tr.testModeTitle}</div>
            <div style={{ font: '300 13px/1.55 "Inter", sans-serif', color: "#3c3c3c", marginTop: 2 }}>
              {tr.testModeDesc} <strong style={{ fontWeight: 700, color: "#262626" }}>4242 4242 4242 4242</strong>, any future expiry, any CVC.
            </div>
          </div>
        </div>
      )}

      {!couponApplied && (
        <>
          <div style={{ marginBottom: 20 }}>
            <Field label={tr.cardholderName}>
              <Input value={state.cardName} onChange={v => setState({...state, cardName: v})} placeholder={state.name || tr.nameOnCard}/>
            </Field>
          </div>

          <div style={{ marginBottom: 8 }}>
            <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626", marginBottom: 10 }}>{tr.cardDetails}</div>
            <div style={{
              minHeight: 48, padding: "0 16px",
              background: "#fff",
              border: cardError ? "1px solid #dc2626" : "1px solid #cccccc",
              display: "flex", alignItems: "center",
            }}>
              <div ref={cardMountRef} style={{ width: "100%" }} />
              {!stripeReady && (
                <span style={{ font: '300 14px/1 "Inter", sans-serif', color: "#9a9a9a" }}>{tr.loadingCardField}</span>
              )}
            </div>
            {cardError && (
              <div style={{ font: '400 11px/1.4 "Inter", sans-serif', color: "#dc2626", marginTop: 6, letterSpacing: "0.3px" }}>{cardError}</div>
            )}
            {!cardError && (
              <div style={{ font: '400 11px/1.4 "Inter", sans-serif', color: "#6b6b6b", marginTop: 6, letterSpacing: "0.3px" }}>
                {tr.cardFieldHint}
              </div>
            )}
          </div>
        </>
      )}

      {couponApplied && (
        <div style={{ padding: "20px 16px", background: "#f0fdf4", border: "1px solid #bbf7d0", marginBottom: 8, display: "flex", gap: 12, alignItems: "center" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="square"><polyline points="20 6 9 17 4 12"/></svg>
          <span style={{ font: '700 14px/1.4 "Inter", sans-serif', color: "#166534" }}>{tr.couponApplied}</span>
        </div>
      )}

      {/* Coupon code */}
      <div style={{ marginTop: 20 }}>
        <button type="button" onClick={() => setCouponOpen(o => !o)} style={{
          background: "none", border: 0, padding: 0, cursor: "pointer",
          font: '400 13px/1 "Inter", sans-serif', color: "#1568be", letterSpacing: "0.3px",
        }}>
          {couponOpen ? tr.hideCoupon : tr.haveCoupon}
        </button>
        {couponOpen && (
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <input
              value={couponCode}
              onChange={e => { setCouponCode(e.target.value); setCoupon(null); setCouponError(null); }}
              onKeyDown={e => e.key === "Enter" && applyCoupon()}
              placeholder={tr.enterCode}
              style={{
                flex: 1, height: 40, padding: "0 12px", border: "1px solid #e6e6e6",
                borderRadius: 0, outline: "none", background: "#fff", color: "#262626",
                font: '300 16px/1 "Inter", sans-serif',
              }}
            />
            <button type="button" onClick={applyCoupon} disabled={couponLoading || !couponCode.trim()} style={{
              height: 40, padding: "0 16px", background: "#262626", color: "#fff", border: 0,
              cursor: couponLoading || !couponCode.trim() ? "not-allowed" : "pointer",
              font: '700 12px/1 "Inter", sans-serif', letterSpacing: "0.5px",
              opacity: couponLoading || !couponCode.trim() ? 0.5 : 1,
            }}>
              {couponLoading ? "…" : tr.apply}
            </button>
          </div>
        )}
        {couponApplied && (
          <div style={{ marginTop: 8, font: '300 13px/1 "Inter", sans-serif', color: "#22c55e" }}>
            {tr.codeAppliedFree}
          </div>
        )}
        {coupon?.type === "percent" && (
          <div style={{ marginTop: 8, font: '300 13px/1 "Inter", sans-serif', color: "#22c55e" }}>
            {tr.codeAppliedPercent?.replace("{percent}", coupon.percent) || `Code applied — ${coupon.percent}% off the rental rate (tax and deposit unaffected).`}
          </div>
        )}
        {couponError && (
          <div style={{ marginTop: 8, font: '300 13px/1 "Inter", sans-serif', color: "#dc2626" }}>{couponError}</div>
        )}
      </div>

      {!couponApplied && (
        <div style={{ padding: 16, background: "#f4f6f9", display: "flex", gap: 12, alignItems: "center", marginTop: 20, marginBottom: 32 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1568be" strokeWidth="1.5" strokeLinecap="square"><rect x="3" y="11" width="18" height="11"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <span style={{ font: '300 13px/1.55 "Inter", sans-serif', color: "#3c3c3c" }}>
            {lang === "es"
              ? `Los datos de la tarjeta van directamente a Stripe — TVR nunca ve el número completo. El cobro de hoy de $${totalAmount} incluye $${rentalAmount} de alquiler${coupon?.type === "percent" ? ` (${coupon.percent}% dto. de $${baseRental})` : ""}, $${taxAmount} de impuesto y un depósito reembolsable de $${depositAmount}.`
              : <>Card data goes directly to Stripe — TVR never sees the full number.{" "}Today's charge of <strong style={{ fontWeight: 700, color: "#262626" }}>${totalAmount}</strong> includes ${rentalAmount} rental{coupon?.type === "percent" ? ` (${coupon.percent}% off $${baseRental})` : ""}, ${taxAmount} tax, and a <strong style={{ fontWeight: 700, color: "#262626" }}>${depositAmount} refundable deposit</strong>.</>
            }
          </span>
        </div>
      )}

      <StepFooter
        onBack={processing ? null : onBack}
        onNext={couponApplied ? handleFreeBook : handlePay}
        nextLabel={processing ? tr.processing : couponApplied ? tr.completeFree : `Pay $${chargeTotal} & confirm`}
        disabled={!valid}
      />
    </StepShell>
  );
}

/* ---------- 3+4 combined: Agreement & Payment ---------- */
function StepAgreementPay({ state, setState, onNext, onBack }) {
  const isMobile = useWindowWidth() < 640;
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang];
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  // ── Agreement ──
  const [scrolledThrough, setScrolledThrough] = React.useState(false);
  const agreementDone = scrolledThrough && state.signature && state.signature.trim().length > 2 && state.agreed;

  function handleAgreementScroll(e) {
    const el = e.target;
    if (!scrolledThrough && el.scrollTop + el.clientHeight >= el.scrollHeight - 20) setScrolledThrough(true);
  }

  // ── Payment (Stripe) ──
  const cardMountRef     = React.useRef(null);
  const stripeRef        = React.useRef(null);
  const cardElementRef   = React.useRef(null);
  const [stripeReady,  setStripeReady]  = React.useState(false);
  const [cardComplete, setCardComplete] = React.useState(false);
  const [cardError,    setCardError]    = React.useState(null);
  const [processing,   setProcessing]   = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    function tryMount() {
      if (cancelled) return;
      if (!window.Stripe || !cardMountRef.current) { setTimeout(tryMount, 100); return; }
      const stripe   = window.Stripe(window.TVR_STRIPE_KEY);
      const elements = stripe.elements();
      const card     = elements.create("card", {
        hidePostalCode: false,
        style: {
          base: { fontSize: "16px", fontFamily: '"Inter", system-ui, sans-serif', fontWeight: "300", color: "#262626", lineHeight: "48px", "::placeholder": { color: "#9a9a9a" }, iconColor: "#1568be" },
          invalid: { color: "#dc2626", iconColor: "#dc2626" },
        },
      });
      card.mount(cardMountRef.current);
      card.on("change", (event) => { setCardError(event.error ? event.error.message : null); setCardComplete(!!event.complete); });
      stripeRef.current      = stripe;
      cardElementRef.current = card;
      setStripeReady(true);
    }
    tryMount();
    return () => {
      cancelled = true;
      if (cardElementRef.current) { try { cardElementRef.current.destroy(); } catch (e) {} cardElementRef.current = null; }
    };
  }, []);

  const trailer       = TRAILERS[state.trailerId];
  const fleet         = (window.TVR_CONTENT && window.TVR_CONTENT.fleet) || [];
  const fleetT        = fleet.find(x => x.id === state.trailerId);
  const days          = state.days || 1;
  const baseRental    = trailer ? calcRental(trailer, days) : 0;
  const depositAmount = fleetT?.deposit || 200;

  const [couponCode,    setCouponCode]    = React.useState("");
  const [couponOpen,    setCouponOpen]    = React.useState(false);
  const [coupon,        setCoupon]        = React.useState(null);
  const [couponError,   setCouponError]   = React.useState(null);
  const [couponLoading, setCouponLoading] = React.useState(false);

  const couponApplied = coupon?.type === "free";
  const brakeControllerFee = state.brakeController === "No — 7-way plug, no built-in brake controller" ? 10 : 0;
  const rentalAmount  = (coupon?.type === "percent" ? Math.round(baseRental * (1 - coupon.percent / 100)) : baseRental) + brakeControllerFee;
  const taxAmount     = Math.round(rentalAmount * 0.0925);
  const totalAmount   = rentalAmount + taxAmount + depositAmount;
  const chargeTotal   = couponApplied ? 0 : totalAmount;

  async function applyCoupon() {
    if (!couponCode.trim()) return;
    setCouponLoading(true); setCouponError(null);
    try {
      const res = await fetch("/.netlify/functions/book", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "coupon", code: couponCode.trim(), days }) });
      const result = await res.json();
      if (result.valid) { setCoupon(result.type === "percent" ? { type: "percent", percent: result.percent } : { type: "free" }); }
      else { setCouponError(result.reason === "multi-day-required" ? tr.couponMultiDayError : tr.couponInvalidError); setCoupon(null); }
    } catch { setCouponError(tr.couponValidateError); }
    finally { setCouponLoading(false); }
  }

  const valid = agreementDone && (couponApplied ? !processing : (stripeReady && cardComplete && !processing));

  const bookingPayload = (paymentMethodId, total) => ({
    action: "book",
    trailerId: state.trailerId,
    trailerName: (window.TVR_CONTENT?.fleet || []).find(x => x.id === state.trailerId)?.name,
    pickup: state.pickup, dropoff: state.dropoff, days: state.days,
    paymentMethodId, rentalAmount: baseRental, taxAmount, depositAmount, totalAmount: total,
    couponCode: couponCode.trim() || undefined,
    sessionId: state.sessionId, docPaths: state.docPaths || {},
    customer: {
      name: state.name, email: state.email, phone: state.phone,
      address: state.address, city: state.city, stateZip: state.stateZip,
      dlNumber: state.dlNumber, towPlate: state.towPlate,
      insuranceCompany: state.insuranceCompany, policyNumber: state.policyNumber,
      tow: state.tow, hitch: state.hitch, brakeController: state.brakeController,
      purpose: state.purpose,
      pickupNote: [`Pickup ${fmtTime(state.pickupTime || DEFAULT_PICKUP_TIME)} · Return ${fmtTime(state.dropoffTime || DEFAULT_PICKUP_TIME)}`, state.pickupNote].filter(Boolean).join(" — "),
      signature: state.signature, marketingOptIn: !!state.marketingOptIn,
    },
  });

  async function finishBooking(paymentMethodId, total) {
    try {
      const res    = await fetch("/.netlify/functions/book", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(bookingPayload(paymentMethodId, total)) });
      const result = await res.json();
      if (!result.success) { setCardError(result.error || "Booking failed. Please try again."); setProcessing(false); return; }
      Bookings.add(state.trailerId, { id: result.bookingId, pickup: state.pickup, dropoff: state.dropoff, name: state.name || "", bookedAt: new Date().toISOString() });
      setProcessing(false);
      setState(s => ({...s, bookingId: result.bookingId}));
      window.location.href = "/booking-confirmed";
    } catch {
      const bookingId = "TVR-" + Date.now().toString(36).toUpperCase();
      Bookings.add(state.trailerId, { id: bookingId, pickup: state.pickup, dropoff: state.dropoff, name: state.name || "", bookedAt: new Date().toISOString() });
      setProcessing(false);
      setState(s => ({...s, bookingId}));
      window.location.href = "/booking-confirmed";
    }
  }

  async function handlePay() {
    const c = Bookings.conflict(state.trailerId, state.pickup, state.dropoff);
    if (c) { alert(`Those dates were just booked (${fmtDate(c.pickup)} – ${fmtDate(c.dropoff)}). Please pick different dates.`); return; }
    setProcessing(true); setCardError(null);
    const { paymentMethod, error } = await stripeRef.current.createPaymentMethod({ type: "card", card: cardElementRef.current, billing_details: { name: state.name || state.cardName || "" } });
    if (error) { setCardError(error.message); setProcessing(false); return; }
    await finishBooking(paymentMethod.id, chargeTotal);
  }

  async function handleFreeBook() {
    setProcessing(true); setCardError(null);
    await finishBooking("COUPON-FREE", 0);
  }

  return (
    <StepShell title={tr.step3bTitle} kicker={tr.step3bKicker}>
      {/* ── Agreement ── */}
      {tr.agreementNote && (
        <div style={{ padding: "12px 16px", background: "#fff8e6", borderLeft: "3px solid #b88017", marginBottom: 20, font: '300 13px/1.55 "Inter", sans-serif', color: "#7a5500" }}>
          {tr.agreementNote}
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <p style={{ font: '300 14px/1.55 "Inter", sans-serif', color: "#3c3c3c", margin: 0, maxWidth: 480 }}>
          {tr.step3bIntro}
        </p>
        <a href="assets/TVR-Rental-Agreement.pdf" target="_blank" rel="noopener" style={{ font: '700 12px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#1568be", display: "inline-flex", alignItems: "center", gap: 6 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          {tr.downloadPDF}
        </a>
      </div>

      <div style={{ border: "1px solid #cccccc", marginBottom: 24, background: "#fff" }}>
        <div style={{ background: "#f4f6f9", borderBottom: "1px solid #e6e6e6", padding: "14px 24px", display: "flex", justifyContent: "space-between" }}>
          <span style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626" }}>{tr.agreementTitle}</span>
          <span style={{ font: '400 11px/1 "Inter", sans-serif', color: "#6b6b6b", letterSpacing: "0.5px" }}>v 1.0 · {today}</span>
        </div>
        <div style={{ padding: 28, maxHeight: 360, overflowY: "auto" }} onScroll={handleAgreementScroll}>
          {[
            ["§1. Definitions", "Agreement means this form and all rental documents. You/your/renter means the customer, authorized renter, and anyone responsible for charges. All persons included as you/your are signing to agree jointly and separately to all obligations, terms, conditions, and amounts owed under this Agreement. We/us/our means Tennessee Valley Rentals LLC. Authorized Driver means only drivers approved on this Agreement. Trailer means the non-motorized trailer rented or any substitutes. Loss of Use means our lost rental time during repair or replacement, calculated at the daily rental rate. Diminished Value means any reduction in value after damage or loss."],
            ["§2. Rental, Indemnity and Warranties", "This is a trailer rental contract. We may repossess the trailer at any time and without prior notice to the extent permitted by law, if it is abandoned, overdue, or used in violation of law or this Agreement. You agree to indemnify and hold us harmless from claims, liability, costs, and attorney fees arising from this rental or your use of the trailer. The trailer is rented as-is, with no express, implied, or apparent warranties, including merchantability or fitness for particular purpose."],
            ["§3. Condition and Return", "You must return the trailer to the agreed location by the agreed date and time, in the same condition received except ordinary wear. It is your responsibility before departure to inspect the trailer for its safety and condition until you accept it or report issues. Replacement equipment may be at our prior approval."],
            ["§4. Damage, Loss, Theft and Reporting", "You are responsible for all damage to, loss of, or theft of the trailer and equipment, whether or not you are at fault, including weather, road conditions, vandalism, recovery, storage, Loss of Use, Diminished Value, missing equipment, and reasonable administrative expenses. If the trailer is lost, stolen, not returned, not repaired, or we reasonably elect not to repair, you are responsible for the trailer actual cash value, replacement cost, or remaining financial loss. You must report accidents, theft, damage, or loss to us and police within 24 hours."],
            ["§5. Equipment / Replacement Cost", "You acknowledge receiving the listed equipment and replacement costs. If any listed item is lost, stolen, damaged, or not returned, you agree to pay the listed replacement cost, or cost of actual repair or replacement, whichever is greater. You had an opportunity to inspect the trailer, tires, hitch, lights, and equipment before accepting it."],
            ["§6. Tow Vehicle and Cargo Responsibility", "You are solely responsible for confirming that your tow vehicle is legally and mechanically capable of towing the trailer and load. You are solely responsible for safe loading, weight distribution, balancing, and securing all cargo."],
            ["§7. Prohibited Uses", "Prohibited uses include: transporting hazardous, dangerous, or illegal materials; transporting people; driving under the influence; use by anyone not listed as an Authorized Driver; false or misleading info at reservation; use outside the continental United States; overloading; towing under/through insufficient clearance; continued use when damage is likely; damage from misuse; or intent to criminally conceal, confiscate, or modify the trailer without written permission."],
            ["§8. Charges", "You agree to pay on demand all amounts due, including rental time, taxes, traffic/toll/parking/camera citations, towing, storage, recovery, collection costs, attorney fees, 5% late payment fee if applicable, and a cleaning fee up to $500 if returned substantially less clean than rented. If we pay a toll or citation for you, a $100 administrative fee may apply to each charge. Early returns do not create a refund unless agreed in writing."],
            ["§9. Deposit and Payment Authorization", "We may apply your deposit to any amounts owed, including our reasonable estimate of damages, administrative costs, Loss of Use, storage, and any other applicable charges. You authorize us to charge your card or payment method on file for amounts owed under this Agreement, including charges discovered after return, subject to your right to dispute them through legal routes."],
            ["§10. Late Return", "The trailer must be returned by the agreed check-in date and time. Late returns are charged at the daily rental rate for each additional day or partial day, plus documented loss, expense, or reservation impact. If the trailer is overdue and we cannot obtain prompt return, we may seek recovery at your expense."],
            ["§11. Cancellation, Rescheduling, No-Show", "Cancellations, rescheduling, and no-shows are governed by the booking terms provided at reservation. Unless different written terms apply, deposits or prepaid amounts may be applied to late cancellation or rescheduling fees rather than another customer. Cancellations made less than 24 hours before the scheduled rental start time may be subject to a $25 late cancellation fee. No-shows may result in forfeiture of any deposit or prepaid amounts."],
            ["§12. GPS Tracking", "For security, recovery, and fleet management, the trailer may have GPS or other tracking technology. You consent to tracking during the rental period and agree not to remove, tamper with, disable, or obscure any device."],
            ["§13. Insurance", "You represent that you have valid automobile liability insurance and any required coverage for towing and using the trailer. You are responsible for confirming coverage. Providing insurance information does not mean we verified coverage or accepted responsibility for any loss."],
            ["§14. Modifications / Entire Agreement", "No item can be waived or modified except in writing signed by both parties. This Agreement is the entire agreement between you and us regarding this rental, and all prior representations or agreements are merged into it."],
            ["§15. Waiver and Severability", "Our waiver of any breach is not a waiver of any additional breach or future performance. Accepting payment or not exercising a right does not waive any provision. You release us from consequential, special, or punitive damages related to this rental or reservation. If any provision is void or unenforceable, the remaining provisions stay valid and enforceable."],
            ["§16. Governing Law and Venue", "This Agreement is governed by Tennessee law. Any claim or dispute related to this Agreement shall be handled in the appropriate Tennessee court in the county where Tennessee Valley Rentals LLC principally operates, unless applicable law requires otherwise."],
            ["§17. Required Photos", "The renter is responsible for submitting clear before-rental and after-rental photos of the trailer and included equipment as requested by TVR. Photos should show the trailer's general condition, tires, lights, coupler, safety chains, jack, ramps/doors/gate, straps, tools, spare tire, and any existing damage. Failure to submit required before and after photos may delay deposit return and may result in partial or full forfeiture of the deposit if TVR cannot reasonably verify the trailer's condition at check-out or return."],
            ["§18. Age Requirement", "Renter must be at least 25 years of age at the time of rental. We reserve the right to refuse rental to anyone who does not meet this requirement. By signing, you confirm that you are 25 years of age or older."],
            ["§19. Acknowledgment", "By signing, you confirm that the information provided is accurate, you have read and reviewed this Agreement, you had the opportunity to ask questions before signing, and you agree to be bound by its terms."],
          ].map(([h, b], i) => (
            <div key={i} style={{ marginBottom: 20 }}>
              <div style={{ font: '700 14px/1.4 "Inter", sans-serif', color: "#262626", marginBottom: 6 }}>{h}</div>
              <p style={{ font: '300 14px/1.6 "Inter", sans-serif', color: "#3c3c3c", margin: 0 }}>{b}</p>
            </div>
          ))}
        </div>
      </div>

      {!scrolledThrough && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", background: "#fff8e6", borderLeft: "3px solid #b88017", marginBottom: 24, font: '400 13px/1.4 "Inter", sans-serif', color: "#7a5500" }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
          {tr.scrollToUnlockPay}
        </div>
      )}

      <div style={{ opacity: scrolledThrough ? 1 : 0.4, pointerEvents: scrolledThrough ? "auto" : "none" }}>
        <div style={{ border: "1px solid #e6e6e6", padding: 24, background: "#f4f6f9", marginBottom: 24 }}>
          <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626", marginBottom: 16 }}>{tr.signatureLabel}</div>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr auto 1fr", gap: 24, alignItems: "end", paddingBottom: 8 }}>
            <div>
              <input value={state.signature || ""} onChange={e => setState({...state, signature: e.target.value})} placeholder={state.name || tr.signaturePlaceholder}
                style={{ width: "100%", height: 48, padding: "0 0 6px 0", background: "transparent", color: state.signature ? "#1568be" : "#9a9a9a", border: 0, borderBottom: "1px solid #262626", borderRadius: 0, font: state.signature ? '700 24px/1 "Brush Script MT", "Comic Sans MS", cursive' : '300 16px/1 "Inter", sans-serif', outline: "none" }}/>
              <div style={{ font: '700 9px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginTop: 8 }}>{tr.signedBy}</div>
            </div>
            <div style={{ width: 32 }}/>
            <div>
              <div style={{ height: 48, display: "flex", alignItems: "flex-end", paddingBottom: 6, font: '300 16px/1 "Inter", sans-serif', color: "#262626", borderBottom: "1px solid #262626" }}>{today}</div>
              <div style={{ font: '700 9px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginTop: 8 }}>{tr.dateLabel}</div>
            </div>
          </div>
        </div>

        <label style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 40, cursor: "pointer" }}>
          <input type="checkbox" checked={!!state.agreed} onChange={e => setState({...state, agreed: e.target.checked})} style={{ width: 18, height: 18, accentColor: "#1568be", marginTop: 2 }}/>
          <span style={{ font: '300 14px/1.55 "Inter", sans-serif', color: "#3c3c3c" }}>
            {tr.agreementCheckbox}
          </span>
        </label>
      </div>

      {/* ── Payment ── */}
      <div style={{ opacity: agreementDone ? 1 : 0.4, pointerEvents: agreementDone ? "auto" : "none" }}>
        <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "2px", textTransform: "uppercase", color: "#1568be", marginBottom: 20 }}>{tr.paymentSection}</div>

        {window.TVR_STRIPE_KEY?.startsWith("pk_test_") && (
          <div style={{ padding: "12px 16px", background: "#fff8e6", borderLeft: "3px solid #b88017", marginBottom: 24, display: "flex", gap: 12, alignItems: "flex-start" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b88017" strokeWidth="2" style={{ flexShrink: 0, marginTop: 2 }}><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            <div>
              <div style={{ font: '700 12px/1.3 "Inter", sans-serif', color: "#262626", letterSpacing: "0.5px", textTransform: "uppercase" }}>{tr.testModeTitle}</div>
              <div style={{ font: '300 13px/1.55 "Inter", sans-serif', color: "#3c3c3c", marginTop: 2 }}>{tr.testModeDesc} <strong style={{ fontWeight: 700, color: "#262626" }}>4242 4242 4242 4242</strong>, any future expiry, any CVC.</div>
            </div>
          </div>
        )}

        {couponApplied ? (
          <div style={{ padding: "20px 16px", background: "#f0fdf4", border: "1px solid #bbf7d0", marginBottom: 8, display: "flex", gap: 12, alignItems: "center" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="square"><polyline points="20 6 9 17 4 12"/></svg>
            <span style={{ font: '700 14px/1.4 "Inter", sans-serif', color: "#166534" }}>{tr.couponAppliedShort}</span>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 20 }}>
              <Field label={tr.cardholderName}>
                <Input value={state.cardName} onChange={v => setState({...state, cardName: v})} placeholder={state.name || tr.nameOnCard}/>
              </Field>
            </div>
            <div style={{ marginBottom: 8 }}>
              <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626", marginBottom: 10 }}>{tr.cardDetails}</div>
              <div style={{ minHeight: 48, padding: "0 16px", background: "#fff", border: cardError ? "1px solid #dc2626" : "1px solid #cccccc", display: "flex", alignItems: "center" }}>
                <div ref={cardMountRef} style={{ width: "100%" }}/>
                {!stripeReady && <span style={{ font: '300 14px/1 "Inter", sans-serif', color: "#9a9a9a" }}>{tr.loadingCardField}</span>}
              </div>
              {cardError && <div style={{ font: '400 11px/1.4 "Inter", sans-serif', color: "#dc2626", marginTop: 6, letterSpacing: "0.3px" }}>{cardError}</div>}
              {!cardError && <div style={{ font: '400 11px/1.4 "Inter", sans-serif', color: "#6b6b6b", marginTop: 6, letterSpacing: "0.3px" }}>{tr.cardFieldHint}</div>}
            </div>
          </>
        )}

        <div style={{ marginTop: 20 }}>
          <button type="button" onClick={() => setCouponOpen(o => !o)} style={{ background: "none", border: 0, padding: 0, cursor: "pointer", font: '400 13px/1 "Inter", sans-serif', color: "#1568be", letterSpacing: "0.3px" }}>
            {couponOpen ? tr.hideCoupon : tr.haveCoupon}
          </button>
          {couponOpen && (
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <input value={couponCode} onChange={e => { setCouponCode(e.target.value); setCoupon(null); setCouponError(null); }} onKeyDown={e => e.key === "Enter" && applyCoupon()} placeholder={tr.enterCode}
                style={{ flex: 1, height: 40, padding: "0 12px", border: "1px solid #e6e6e6", borderRadius: 0, outline: "none", background: "#fff", color: "#262626", font: '300 16px/1 "Inter", sans-serif' }}/>
              <button type="button" onClick={applyCoupon} disabled={couponLoading || !couponCode.trim()} style={{ height: 40, padding: "0 16px", background: "#262626", color: "#fff", border: 0, cursor: couponLoading || !couponCode.trim() ? "not-allowed" : "pointer", font: '700 12px/1 "Inter", sans-serif', letterSpacing: "0.5px", opacity: couponLoading || !couponCode.trim() ? 0.5 : 1 }}>
                {couponLoading ? "…" : tr.apply}
              </button>
            </div>
          )}
          {coupon?.type === "percent" && <div style={{ marginTop: 8, font: '300 13px/1 "Inter", sans-serif', color: "#22c55e" }}>{tr.codeAppliedPercent?.replace("{percent}", coupon.percent) || `Code applied — ${coupon.percent}% off the rental rate (tax and deposit unaffected).`}</div>}
          {couponError && <div style={{ marginTop: 8, font: '300 13px/1 "Inter", sans-serif', color: "#dc2626" }}>{couponError}</div>}
        </div>

        {!couponApplied && (
          <div style={{ padding: 16, background: "#f4f6f9", display: "flex", gap: 12, alignItems: "center", marginTop: 20, marginBottom: 8 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1568be" strokeWidth="1.5" strokeLinecap="square"><rect x="3" y="11" width="18" height="11"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span style={{ font: '300 13px/1.55 "Inter", sans-serif', color: "#3c3c3c" }}>
              {lang === "es"
                ? `Los datos de la tarjeta van directamente a Stripe — TVR nunca ve el número completo. El cobro de hoy de $${totalAmount} incluye $${rentalAmount} de alquiler${coupon?.type === "percent" ? ` (${coupon.percent}% dto. de $${baseRental})` : ""}, $${taxAmount} de impuesto y un depósito reembolsable de $${depositAmount}.`
                : <>Card data goes directly to Stripe — TVR never sees the full number.{" "}Today's charge of <strong style={{ fontWeight: 700, color: "#262626" }}>${totalAmount}</strong> includes ${rentalAmount} rental{coupon?.type === "percent" ? ` (${coupon.percent}% off $${baseRental})` : ""}, ${taxAmount} tax, and a <strong style={{ fontWeight: 700, color: "#262626" }}>${depositAmount} refundable deposit</strong>.</>
              }
            </span>
          </div>
        )}
      </div>

      <div style={{ marginTop: 32 }}>
        <StepFooter
          onBack={processing ? null : onBack}
          onNext={couponApplied ? handleFreeBook : handlePay}
          nextLabel={processing ? tr.processing : couponApplied ? tr.completeFreeShort : `Pay $${chargeTotal} & confirm`}
          disabled={!valid}
        />
      </div>
    </StepShell>
  );
}

/* ---------- 7. Confirmation ---------- */
function StepDone({ state, onReset }) {
  const isMobile = useWindowWidth() < 640;
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang];
  const trailer = TRAILERS[state.trailerId];
  const [password, setPassword]     = React.useState("");
  const [acctStatus, setAcctStatus] = React.useState("idle"); // idle | loading | success | error
  const [acctError, setAcctError]   = React.useState("");

  async function handleCreateAccount() {
    if (password.length < 6) { setAcctError(tr.passwordTooShort); return; }
    setAcctStatus("loading");
    setAcctError("");
    try {
      const res  = await fetch("/.netlify/functions/create-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: state.email,
          password,
          profile: {
            name: state.name, phone: state.phone,
            address: state.address, city: state.city, stateZip: state.stateZip,
            tow: state.tow, hitch: state.hitch, brakeController: state.brakeController,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) { setAcctStatus("error"); setAcctError(data.error || tr.somethingWentWrong); return; }
      setAcctStatus("success");
    } catch {
      setAcctStatus("error");
      setAcctError(tr.networkError);
    }
  }
  return (
    <StepShell title={null} kicker={null} wide>
      <div style={{ position: "relative", background: "#f4f6f9", padding: 48, marginBottom: 24 }}>
        <div style={{ position: "absolute", top: 0, left: 0, width: 6, height: "100%", background: "#b5212b" }}/>
        <div style={{ paddingLeft: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
            <span style={{ width: 32, height: 32, background: "#22c55e", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="square"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
            <span style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "2px", textTransform: "uppercase", color: "#1568be" }}>{tr.reservationSubmitted.replace("{id}", state.bookingId || "PENDING")}</span>
          </div>
          <h1 style={{ font: '700 48px/1.1 "Inter", sans-serif', margin: 0, color: "#262626" }}>
            {tr.youreSet} {state.name?.split(" ")[0] || "friend"}{tr.confirmationSuffix}
          </h1>
          <p style={{ font: '300 17px/1.55 "Inter", sans-serif', color: "#3c3c3c", marginTop: 16, maxWidth: 520 }}>
            {lang === "es"
              ? <>Tendremos el {trailer?.name} listo para recoger el <strong style={{ color: "#262626", fontWeight: 700 }}>{state.pickup}{state.pickupTime ? " a las " + fmtTime(state.pickupTime) : ""}</strong>. Le enviaremos un mensaje de texto para confirmar y la dirección de recogida. Se ha enviado una confirmación a {state.email}.</>
              : <>We'll have the {trailer?.name} ready for pickup on <strong style={{ color: "#262626", fontWeight: 700 }}>{state.pickup}{state.pickupTime ? " at " + fmtTime(state.pickupTime) : ""}</strong>. We'll text you to confirm and send the pickup address. A confirmation has been sent to {state.email}.</>
            }
          </p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "14px 20px", background: "#fff8e6", borderLeft: "4px solid #b88017", marginBottom: 24 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b88017" strokeWidth="2" style={{ flexShrink: 0, marginTop: 2 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <span style={{ font: '300 14px/1.55 "Inter", sans-serif', color: "#3c3c3c" }}>
          <strong style={{ fontWeight: 700, color: "#262626" }}>{tr.bookingPendingTitle}</strong> {tr.bookingPendingDesc}
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr 1fr", gap: 0, border: "1px solid #e6e6e6", marginBottom: 0 }}>
        {[
          { k: tr.pickupLabel, v: state.pickup + (state.pickupTime ? " · " + fmtTime(state.pickupTime) : "") },
          { k: tr.returnLabel, v: state.dropoff + (state.dropoffTime ? " · " + fmtTime(state.dropoffTime) : "") },
          { k: tr.confirmationLabel, v: tr.sentToPhone },
        ].map((c, i) => (
          <div key={i} style={{ padding: 24, borderRight: !isMobile && i < 2 ? "1px solid #e6e6e6" : 0, borderBottom: isMobile && i < 2 ? "1px solid #e6e6e6" : 0 }}>
            <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginBottom: 12 }}>{c.k}</div>
            <div style={{ font: '700 18px/1.3 "Inter", sans-serif', color: "#262626" }}>{c.v}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: "20px 24px", border: "1px solid #e6e6e6", borderTop: "none", marginBottom: 16 }}>
        <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginBottom: 8 }}>Pickup Address</div>
        <div style={{ font: '700 17px/1.3 "Inter", sans-serif', color: "#262626", marginBottom: 6 }}>{(window.TVR_CONTENT?.brand?.pickupAddress) || "4217 Shady Oak Dr, Ooltewah TN 37363"}</div>
        <div style={{ font: '300 13px/1.5 "Inter", sans-serif', color: "#b5212b" }}>Do not arrive early without TVR approval — your trailer may not be ready yet.</div>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        <BkButton>{tr.addToCalendar}</BkButton>
        <BkButton variant="secondary" onClick={onReset}>{tr.newReservation}</BkButton>
      </div>

      {acctStatus === "success" ? (
        <div style={{ marginTop: 24, display: "flex", gap: 12, alignItems: "center", padding: "16px 20px", background: "#f0fdf4", borderLeft: "4px solid #22c55e" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="square"><polyline points="20 6 9 17 4 12"/></svg>
          <span style={{ font: '300 14px/1.55 "Inter", sans-serif', color: "#3c3c3c" }}>
            <strong style={{ fontWeight: 700, color: "#262626" }}>{tr.accountCreated}</strong> {tr.accountCreatedDesc}
          </span>
        </div>
      ) : (
        <div style={{ marginTop: 24, padding: 24, background: "#f4f6f9", borderTop: "3px solid #1568be" }}>
          <div style={{ font: '700 15px/1 "Inter", sans-serif', color: "#262626", marginBottom: 6 }}>{tr.bookFasterTitle}</div>
          <p style={{ font: '300 14px/1.55 "Inter", sans-serif', color: "#6b6b6b", margin: "0 0 16px" }}>
            {tr.bookFasterDesc.replace("{email}", state.email)}
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              type="password"
              placeholder={tr.choosePassword}
              value={password}
              onChange={e => { setPassword(e.target.value); setAcctError(""); }}
              style={{ flex: 1, minWidth: 180, height: 44, padding: "0 14px", border: "1px solid #e6e6e6",
                background: "#fff", font: '300 16px/1 "Inter", sans-serif', outline: "none" }}
              onFocus={e => e.target.style.borderColor = "#262626"}
              onBlur={e  => e.target.style.borderColor = "#e6e6e6"}
            />
            <BkButton onClick={handleCreateAccount} disabled={acctStatus === "loading"}>
              {acctStatus === "loading" ? tr.creating : tr.createAccount}
            </BkButton>
          </div>
          {acctError && (
            <div style={{ font: '300 13px/1.4 "Inter", sans-serif', color: "#b5212b", marginTop: 8 }}>{acctError}</div>
          )}
        </div>
      )}
    </StepShell>
  );
}

/* ---------- Admin invite: single combined step (summary + docs + agreement) ---------- */
function StepInviteComplete({ state, setState, onNext }) {
  const isMobile = useWindowWidth() < 768;
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang];
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  // ── Reservation summary helpers ──
  const fleet = (window.TVR_CONTENT && window.TVR_CONTENT.fleet) || [];
  const fleetT = fleet.find(x => x.id === state.trailerId);
  const trailerName = fleetT?.name || state.trailerId || "—";
  function fmtDateLabel(d) {
    if (!d) return "—";
    const [y, m, day] = d.split("-").map(Number);
    return new Date(y, m - 1, day).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  }
  const pickupLabel  = fmtDateLabel(state.pickup)  + (state.pickupTime  ? " · " + fmtTime(state.pickupTime)  : "");
  const dropoffLabel = fmtDateLabel(state.dropoff) + (state.dropoffTime ? " · " + fmtTime(state.dropoffTime) : "");

  // ── Documents ──
  const docList = [
    { id: "license",   t: tr.driverLicense,  s: tr.driverLicenseHint },
    { id: "insurance", t: tr.insuranceCard,  s: tr.insuranceCardHint },
  ];
  const docsValid = docList.every(d => state.docs?.[d.id] && state.docs[d.id].status !== "uploading");

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
    return (bytes / 1024 / 1024).toFixed(1) + " MB";
  }

  function handleFile(id, e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { alert("That file is over 10 MB. Please pick a smaller file."); e.target.value = ""; return; }
    setState(s => ({ ...s, docs: { ...(s.docs || {}), [id]: { name: file.name, size: formatSize(file.size), type: file.type, status: "uploading" } } }));
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target.result.split(",")[1];
      try {
        const res = await fetch("/.netlify/functions/upload-doc", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ file: base64, filename: file.name, mimeType: file.type || "application/octet-stream", docId: id, sessionId: state.sessionId }),
        });
        const result = await res.json();
        setState(s => ({
          ...s,
          docs: { ...(s.docs || {}), [id]: { name: file.name, size: formatSize(file.size), type: file.type, status: "uploaded" } },
          ...(result.path ? { docPaths: { ...(s.docPaths || {}), [id]: result.path } } : {}),
        }));
      } catch {
        setState(s => ({ ...s, docs: { ...(s.docs || {}), [id]: { name: file.name, size: formatSize(file.size), type: file.type, status: "uploaded" } } }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function triggerPick(id) { const el = document.getElementById(`tvr-upload-inv-${id}`); if (el) el.click(); }

  // ── Agreement ──
  const [scrolledThrough, setScrolledThrough] = React.useState(false);
  const agreementDone = scrolledThrough && state.signature && state.signature.trim().length > 2 && state.agreed;
  function handleAgreementScroll(e) {
    const el = e.target;
    if (!scrolledThrough && el.scrollTop + el.clientHeight >= el.scrollHeight - 20) setScrolledThrough(true);
  }

  const fleetT2        = (window.TVR_CONTENT?.fleet || []).find(x => x.id === state.trailerId);
  const trailer        = TRAILERS[state.trailerId];
  const days           = state.days || 1;
  const rental         = trailer ? calcRental(trailer, days) : 0;
  const tax            = Math.round(rental * 0.0925);
  const deposit        = fleetT2?.deposit || 200;
  const totalDue       = rental + tax + deposit;

  const cardMountRef   = React.useRef(null);
  const stripeRef      = React.useRef(null);
  const cardElementRef = React.useRef(null);
  const [stripeReady,  setStripeReady]  = React.useState(false);
  const [cardComplete, setCardComplete] = React.useState(false);
  const [cardError,    setCardError]    = React.useState(null);
  const [processing,   setProcessing]   = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    function tryMount() {
      if (cancelled) return;
      if (!window.Stripe || !cardMountRef.current) { setTimeout(tryMount, 100); return; }
      const stripe   = window.Stripe(window.TVR_STRIPE_KEY);
      const elements = stripe.elements();
      const card     = elements.create("card", {
        hidePostalCode: false,
        style: {
          base: { fontSize: "16px", fontFamily: '"Inter", system-ui, sans-serif', fontWeight: "300", color: "#262626", lineHeight: "48px", "::placeholder": { color: "#9a9a9a" }, iconColor: "#1568be" },
          invalid: { color: "#dc2626", iconColor: "#dc2626" },
        },
      });
      card.mount(cardMountRef.current);
      card.on("change", (e) => { setCardError(e.error ? e.error.message : null); setCardComplete(!!e.complete); });
      stripeRef.current      = stripe;
      cardElementRef.current = card;
      setStripeReady(true);
    }
    tryMount();
    return () => {
      cancelled = true;
      if (cardElementRef.current) { try { cardElementRef.current.destroy(); } catch (_) {} cardElementRef.current = null; }
    };
  }, []);

  const valid = docsValid && !!state.signature && state.signature.trim().length > 2 && !!state.agreed && stripeReady && cardComplete && !processing;

  async function handleSubmit() {
    if (!stripeRef.current || !cardElementRef.current) return;
    setProcessing(true);
    setCardError(null);
    const { paymentMethod, error } = await stripeRef.current.createPaymentMethod({
      type: "card",
      card: cardElementRef.current,
      billing_details: { name: state.name || "" },
    });
    if (error) { setCardError(error.message); setProcessing(false); return; }

    async function submitBooking(pmId, piId) {
      const res = await fetch("/.netlify/functions/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action:       "book",
          trailerId:    state.trailerId,
          trailerName:  fleetT2?.name || state.trailerId,
          pickup:       state.pickup,
          dropoff:      state.dropoff,
          days,
          ...(pmId ? { paymentMethodId: pmId } : { paymentIntentId: piId }),
          rentalAmount: rental,
          taxAmount:    tax,
          depositAmount: deposit,
          totalAmount:  totalDue,
          sessionId:    state.sessionId,
          docPaths:     state.docPaths || {},
          customer: {
            name:          state.name,
            email:         state.email,
            phone:         state.phone,
            tow:           state.tow,
            hitch:         state.hitch,
            purpose:       state.purpose,
            pickupNote:    `Pickup ${fmtTime(state.pickupTime || DEFAULT_PICKUP_TIME)} · Return ${fmtTime(state.dropoffTime || DEFAULT_PICKUP_TIME)}`,
            signature:     state.signature,
            marketingOptIn: false,
          },
        }),
      });
      return res.json();
    }

    try {
      let result = await submitBooking(paymentMethod.id, null);
      if (result.requires_action) {
        const { paymentIntent, error: actionErr } = await stripeRef.current.handleNextAction(result.client_secret);
        if (actionErr) { setCardError(actionErr.message); setProcessing(false); return; }
        result = await submitBooking(null, paymentIntent.id);
      }
      if (!result.success) { setCardError(result.error || "Booking failed. Please try again."); setProcessing(false); return; }
      setState(s => ({ ...s, bookingId: result.bookingId }));
      onNext();
    } catch {
      setCardError("Could not connect. Please try again.");
      setProcessing(false);
    }
  }

  return (
    <StepShell title="Review & sign to continue" kicker="STEP 1 · YOUR RESERVATION">

      {/* ── 1. Reservation summary ── */}
      <div style={{ background: "#f4f6f9", border: "1px solid #e6e6e6", marginBottom: 40 }}>
        <div style={{ background: "#1568be", padding: "12px 20px", display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="square"><rect x="3" y="11" width="18" height="11" rx="1"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <span style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#fff" }}>Reservation summary</span>
        </div>
        <div style={{ padding: "20px 24px", display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "16px 32px" }}>
          {[
            ["Trailer", trailerName],
            ["Pickup",  pickupLabel],
            ["Return",  dropoffLabel],
            ...(state.tow ? [["Tow vehicle", state.tow]] : []),
          ].map(([label, value]) => (
            <div key={label}>
              <div style={{ font: '700 10px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginBottom: 4 }}>{label}</div>
              <div style={{ font: '400 15px/1.4 "Inter", sans-serif', color: "#262626" }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 2. Documents ── */}
      <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "2px", textTransform: "uppercase", color: "#1568be", marginBottom: 12 }}>Upload documents</div>
      <div style={{ display: "grid", gap: 12, marginBottom: 32 }}>
        {docList.map(d => {
          const f = state.docs?.[d.id];
          return (
            <div key={d.id}
              onClick={isMobile ? () => triggerPick(d.id) : undefined}
              style={{ border: f ? "1px solid #e6e6e6" : "1px dashed #cccccc", background: f ? "#fff" : "#f4f6f9", padding: 20, display: "flex", gap: 14, alignItems: "center", cursor: isMobile ? "pointer" : "default" }}>
              <input id={`tvr-upload-inv-${d.id}`} type="file" accept="image/*,application/pdf"
                style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
                onChange={(e) => handleFile(d.id, e)}/>
              <div style={{ width: 40, height: 40, border: "1px solid " + (f ? "#22c55e" : "#cccccc"), background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {f ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="square"><polyline points="20 6 9 17 4 12"/></svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1568be" strokeWidth="1.5" strokeLinecap="square"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ font: '700 15px/1.4 "Inter", sans-serif', color: "#262626" }}>{d.t}</div>
                <div style={{ font: '300 13px/1.4 "Inter", sans-serif', color: "#6b6b6b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {f ? <><span style={{ color: "#262626", fontWeight: 700 }}>{f.name}</span> · {f.size} · <span style={{ color: f.status === "uploading" ? "#b88017" : "#22c55e", fontWeight: 700 }}>{f.status === "uploading" ? tr.uploading : tr.uploaded}</span></> : (isMobile ? d.s : d.s)}
                </div>
              </div>
              {!isMobile && (
                <BkButton variant={f ? "ghost" : "secondary"} onClick={() => triggerPick(d.id)}>{f ? tr.replace : tr.upload}</BkButton>
              )}
            </div>
          );
        })}
      </div>

      {/* ── 3. Rental agreement ── */}
      <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "2px", textTransform: "uppercase", color: "#1568be", marginBottom: 12 }}>Rental agreement</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <p style={{ font: '300 14px/1.55 "Inter", sans-serif', color: "#3c3c3c", margin: 0 }}>{tr.agreementIntro}</p>
        <a href="assets/TVR-Rental-Agreement.pdf" target="_blank" rel="noopener" style={{ font: '700 12px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#1568be", display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0, marginLeft: 16 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          PDF
        </a>
      </div>

      <div style={{ border: "1px solid #cccccc", marginBottom: 20, background: "#fff" }}>
        <div style={{ background: "#f4f6f9", borderBottom: "1px solid #e6e6e6", padding: "12px 20px", display: "flex", justifyContent: "space-between" }}>
          <span style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626" }}>{tr.agreementTitle}</span>
          <span style={{ font: '400 11px/1 "Inter", sans-serif', color: "#6b6b6b" }}>v 1.0 · {today}</span>
        </div>
        <div style={{ padding: 24, maxHeight: 320, overflowY: "auto" }} onScroll={handleAgreementScroll}>
          {[
            ["§1. Definitions", "Agreement means this form and all rental documents. You/your/renter means the customer, authorized renter, and anyone responsible for charges. All persons included as you/your are signing to agree jointly and separately to all obligations, terms, conditions, and amounts owed under this Agreement. We/us/our means Tennessee Valley Rentals LLC. Authorized Driver means only drivers approved on this Agreement. Trailer means the non-motorized trailer rented or any substitutes. Loss of Use means our lost rental time during repair or replacement, calculated at the daily rental rate. Diminished Value means any reduction in value after damage or loss."],
            ["§2. Rental, Indemnity and Warranties", "This is a trailer rental contract. We may repossess the trailer at any time and without prior notice to the extent permitted by law, if it is abandoned, overdue, or used in violation of law or this Agreement. You agree to indemnify and hold us harmless from claims, liability, costs, and attorney fees arising from this rental or your use of the trailer. The trailer is rented as-is, with no express, implied, or apparent warranties, including merchantability or fitness for particular purpose."],
            ["§3. Condition and Return", "You must return the trailer to the agreed location by the agreed date and time, in the same condition received except ordinary wear. It is your responsibility before departure to inspect the trailer for its safety and condition until you accept it or report issues. Replacement equipment may be at our prior approval."],
            ["§4. Damage, Loss, Theft and Reporting", "You are responsible for all damage to, loss of, or theft of the trailer and equipment, whether or not you are at fault, including weather, road conditions, vandalism, recovery, storage, Loss of Use, Diminished Value, missing equipment, and reasonable administrative expenses. If the trailer is lost, stolen, not returned, not repaired, or we reasonably elect not to repair, you are responsible for the trailer actual cash value, replacement cost, or remaining financial loss. You must report accidents, theft, damage, or loss to us and police within 24 hours."],
            ["§5. Equipment / Replacement Cost", "You acknowledge receiving the listed equipment and replacement costs. If any listed item is lost, stolen, damaged, or not returned, you agree to pay the listed replacement cost, or cost of actual repair or replacement, whichever is greater. You had an opportunity to inspect the trailer, tires, hitch, lights, and equipment before accepting it."],
            ["§6. Tow Vehicle and Cargo Responsibility", "You are solely responsible for confirming that your tow vehicle is legally and mechanically capable of towing the trailer and load. You are solely responsible for safe loading, weight distribution, balancing, and securing all cargo."],
            ["§7. Prohibited Uses", "Prohibited uses include: transporting hazardous, dangerous, or illegal materials; transporting people; driving under the influence; use by anyone not listed as an Authorized Driver; false or misleading info at reservation; use outside the continental United States; overloading; towing under/through insufficient clearance; continued use when damage is likely; damage from misuse; or intent to criminally conceal, confiscate, or modify the trailer without written permission."],
            ["§8. Charges", "You agree to pay on demand all amounts due, including rental time, taxes, traffic/toll/parking/camera citations, towing, storage, recovery, collection costs, attorney fees, 5% late payment fee if applicable, and a cleaning fee up to $500 if returned substantially less clean than rented. If we pay a toll or citation for you, a $100 administrative fee may apply to each charge. Early returns do not create a refund unless agreed in writing."],
            ["§9. Deposit and Payment Authorization", "We may apply your deposit to any amounts owed, including our reasonable estimate of damages, administrative costs, Loss of Use, storage, and any other applicable charges. You authorize us to charge your card or payment method on file for amounts owed under this Agreement, including charges discovered after return, subject to your right to dispute them through legal routes."],
            ["§10. Late Return", "The trailer must be returned by the agreed check-in date and time. Late returns are charged at the daily rental rate for each additional day or partial day, plus documented loss, expense, or reservation impact. If the trailer is overdue and we cannot obtain prompt return, we may seek recovery at your expense."],
            ["§11. Cancellation, Rescheduling, No-Show", "Cancellations, rescheduling, and no-shows are governed by the booking terms provided at reservation. Unless different written terms apply, deposits or prepaid amounts may be applied to late cancellation or rescheduling fees rather than another customer. Cancellations made less than 24 hours before the scheduled rental start time may be subject to a $25 late cancellation fee. No-shows may result in forfeiture of any deposit or prepaid amounts."],
            ["§12. GPS Tracking", "For security, recovery, and fleet management, the trailer may have GPS or other tracking technology. You consent to tracking during the rental period and agree not to remove, tamper with, disable, or obscure any device."],
            ["§13. Insurance", "You represent that you have valid automobile liability insurance and any required coverage for towing and using the trailer. You are responsible for confirming coverage. Providing insurance information does not mean we verified coverage or accepted responsibility for any loss."],
            ["§14. Modifications / Entire Agreement", "No item can be waived or modified except in writing signed by both parties. This Agreement is the entire agreement between you and us regarding this rental, and all prior representations or agreements are merged into it."],
            ["§15. Waiver and Severability", "Our waiver of any breach is not a waiver of any additional breach or future performance. Accepting payment or not exercising a right does not waive any provision. You release us from consequential, special, or punitive damages related to this rental or reservation. If any provision is void or unenforceable, the remaining provisions stay valid and enforceable."],
            ["§16. Governing Law and Venue", "This Agreement is governed by Tennessee law. Any claim or dispute related to this Agreement shall be handled in the appropriate Tennessee court in the county where Tennessee Valley Rentals LLC principally operates, unless applicable law requires otherwise."],
            ["§17. Required Photos", "The renter is responsible for submitting clear before-rental and after-rental photos of the trailer and included equipment as requested by TVR. Photos should show the trailer's general condition, tires, lights, coupler, safety chains, jack, ramps/doors/gate, straps, tools, spare tire, and any existing damage. Failure to submit required before and after photos may delay deposit return and may result in partial or full forfeiture of the deposit if TVR cannot reasonably verify the trailer's condition at check-out or return."],
            ["§18. Age Requirement", "Renter must be at least 25 years of age at the time of rental. We reserve the right to refuse rental to anyone who does not meet this requirement. By signing, you confirm that you are 25 years of age or older."],
            ["§19. Acknowledgment", "By signing, you confirm that the information provided is accurate, you have read and reviewed this Agreement, you had the opportunity to ask questions before signing, and you agree to be bound by its terms."],
          ].map(([h, b], i) => (
            <div key={i} style={{ marginBottom: 18 }}>
              <div style={{ font: '700 13px/1.4 "Inter", sans-serif', color: "#262626", marginBottom: 5 }}>{h}</div>
              <p style={{ font: '300 13px/1.6 "Inter", sans-serif', color: "#3c3c3c", margin: 0 }}>{b}</p>
            </div>
          ))}
        </div>
      </div>

      {!scrolledThrough && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", background: "#fff8e6", borderLeft: "3px solid #b88017", marginBottom: 20, font: '400 13px/1.4 "Inter", sans-serif', color: "#7a5500" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
          {tr.scrollToUnlock}
        </div>
      )}

      <div style={{ border: "1px solid #e6e6e6", padding: 20, background: "#f4f6f9", marginBottom: 20 }}>
        <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#262626", marginBottom: 14 }}>{tr.signatureLabel}</div>
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr auto 1fr", gap: 20, alignItems: "end", paddingBottom: 8 }}>
          <div>
            <input value={state.signature || ""} onChange={e => setState({...state, signature: e.target.value})} placeholder={state.name || tr.signaturePlaceholder}
              style={{ width: "100%", height: 48, padding: "0 0 6px 0", background: "transparent", color: state.signature ? "#1568be" : "#9a9a9a", border: 0, borderBottom: "1px solid #262626", borderRadius: 0, font: state.signature ? '700 24px/1 "Brush Script MT", "Comic Sans MS", cursive' : '300 16px/1 "Inter", sans-serif', outline: "none" }}/>
            <div style={{ font: '700 9px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginTop: 8 }}>{tr.signedBy}</div>
          </div>
          <div style={{ width: 24 }}/>
          <div>
            <div style={{ height: 48, display: "flex", alignItems: "flex-end", paddingBottom: 6, font: '300 15px/1 "Inter", sans-serif', color: "#262626", borderBottom: "1px solid #262626" }}>{today}</div>
            <div style={{ font: '700 9px/1 "Inter", sans-serif', letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b6b6b", marginTop: 8 }}>{tr.dateLabel}</div>
          </div>
        </div>
      </div>

      <label style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 32, cursor: "pointer" }}>
        <input type="checkbox" checked={!!state.agreed} onChange={e => setState({...state, agreed: e.target.checked})} style={{ width: 18, height: 18, accentColor: "#1568be", marginTop: 2 }}/>
        <span style={{ font: '300 14px/1.55 "Inter", sans-serif', color: "#3c3c3c" }}>{tr.agreementCheckbox}</span>
      </label>

      {/* ── 4. Payment ── */}
      <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "2px", textTransform: "uppercase", color: "#1568be", marginBottom: 12 }}>Payment</div>
      <div style={{ background: "#f4f6f9", border: "1px solid #e6e6e6", padding: "16px 20px", marginBottom: 16 }}>
        {[["Rental", rental], ["Tax (9.25%)", tax], ["Deposit (refundable)", deposit]].map(([label, amt]) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", font: '300 14px/1.8 "Inter", sans-serif', color: "#3c3c3c" }}>
            <span>{label}</span><span>${amt}</span>
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", font: '700 16px/1.4 "Inter", sans-serif', color: "#262626", borderTop: "1px solid #e6e6e6", marginTop: 8, paddingTop: 10 }}>
          <span>Total due today</span><span>${totalDue}</span>
        </div>
      </div>
      <div style={{ minHeight: 48, padding: "0 16px", background: "#fff", border: cardError ? "1px solid #dc2626" : "1px solid #e6e6e6", display: "flex", alignItems: "center", marginBottom: 6 }}>
        <div ref={cardMountRef} style={{ width: "100%" }}/>
        {!stripeReady && <span style={{ font: '300 14px/1 "Inter", sans-serif', color: "#9a9a9a" }}>Loading card field…</span>}
      </div>
      {cardError && <div style={{ font: '300 13px/1.4 "Inter", sans-serif', color: "#dc2626", marginBottom: 10 }}>{cardError}</div>}

      <div style={{ borderTop: "1px solid #e6e6e6", paddingTop: 24, marginTop: 16 }}>
        <BkButton onClick={handleSubmit} disabled={!valid} full={isMobile}>
          {processing ? "Processing…" : `Pay $${totalDue} & Complete Booking →`}
        </BkButton>
        {!valid && !processing && (
          <div style={{ marginTop: 10, font: '300 13px/1.4 "Inter", sans-serif', color: "#9a9a9a" }}>
            {!state.signature || state.signature.trim().length <= 2
              ? "Sign your name above to continue."
              : !state.agreed
              ? "Check the agreement box to continue."
              : "Enter your card details above."}
          </div>
        )}
      </div>
    </StepShell>
  );
}

/* ---------- Step shell + footer ---------- */
function StepShell({ kicker, title, children, wide }) {
  const isMobile = useWindowWidth() < 768;
  return (
    <div>
      {kicker && <div style={{ font: '700 11px/1 "Inter", sans-serif', letterSpacing: "2px", textTransform: "uppercase", color: "#1568be", marginBottom: isMobile ? 10 : 16 }}>{kicker}</div>}
      {title && <h1 style={{ font: `700 ${isMobile ? "22px" : "36px"}/1.1 "Inter", sans-serif`, color: "#262626", margin: 0, marginBottom: isMobile ? 24 : 40 }}>{title}</h1>}
      {children}
    </div>
  );
}

function StepFooter({ onBack, onNext, nextLabel, disabled }) {
  const isMobile = useWindowWidth() < 768;
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang];
  if (isMobile) {
    return (
      <div style={{ paddingTop: 24, borderTop: "1px solid #e6e6e6" }}>
        <BkButton onClick={onNext} disabled={disabled} full>{nextLabel} →</BkButton>
        {onBack && (
          <button onClick={onBack} style={{
            display: "block", width: "100%", marginTop: 12, background: "none", border: 0,
            padding: "8px 0", cursor: "pointer", textAlign: "center",
            font: '700 13px/1 "Inter", sans-serif', color: "#6b6b6b", letterSpacing: "0.5px",
          }}>{tr.back}</button>
        )}
      </div>
    );
  }
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 24, borderTop: "1px solid #e6e6e6" }}>
      {onBack ? <BkButton variant="ghost" onClick={onBack}>{tr.back}</BkButton> : <span/>}
      <BkButton onClick={onNext} disabled={disabled}>{nextLabel} →</BkButton>
    </div>
  );
}

window.BK = {
  LangContext,
  TopBar, Stepper, OrderSummary,
  StepTrailerDates, StepCustomer, StepDocs, StepCustomerDocs, StepAgreement, StepPayment, StepAgreementPay, StepDone,
  StepInviteComplete,
  Button: BkButton,
  TRAILERS,
};
