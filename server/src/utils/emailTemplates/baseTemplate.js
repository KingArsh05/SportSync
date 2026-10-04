/**
 * Reusable HTML component to render individual OTP digits in modern styled boxes.
 * @param {string|number} otp 
 * @returns {string} HTML string of table cells
 */
export const renderOtpBoxes = (otp) =>
  String(otp)
    .split("")
    .map(
      (digit) => `
      <td style="padding: 0 4px;">
        <div style="
          width: 46px;
          height: 54px;
          background: #0f172a;
          border: 2px solid #38bdf8;
          border-radius: 12px;
          font-size: 26px;
          font-weight: 700;
          color: #38bdf8;
          line-height: 50px;
          text-align: center;
          box-shadow: 0 4px 12px rgba(56, 189, 248, 0.25);
        ">${digit}</div>
      </td>`
    )
    .join("");
