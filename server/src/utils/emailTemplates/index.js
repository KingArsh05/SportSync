import { registrationTemplate } from "./registrationTemplate.js";
import { forgotPasswordTemplate } from "./forgotPasswordTemplate.js";

export const EMAIL_PURPOSES = Object.freeze({
  REGISTRATION: "registration",
  FORGOT_PASSWORD: "forgot_password",
});

export const getEmailTemplate = (purpose, otp, username) => {
  const normalizedPurpose = String(purpose || "").toLowerCase().trim();

  switch (normalizedPurpose) {
    case EMAIL_PURPOSES.REGISTRATION:
      return registrationTemplate(otp, username);

    case EMAIL_PURPOSES.FORGOT_PASSWORD:
      return forgotPasswordTemplate(otp, username);

    default:
      console.warn(`[AreNova Mail] Unknown purpose "${purpose}", defaulting to registration template.`);
      return registrationTemplate(otp, username);
  }
};

export { registrationTemplate, forgotPasswordTemplate };
