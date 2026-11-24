import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths to templates & assets in server/public
const CERT_TEMPLATES_DIR = path.resolve(__dirname, "../../public/Certificates");
const FONTS_DIR = path.resolve(__dirname, "../../public/fonts");

/**
 * Formats position ordinal (1st, 2nd, 3rd)
 */
export const getPositionText = (position) => {
  if (position === 1) return "1st";
  if (position === 2) return "2nd";
  if (position === 3) return "3rd";
  return "";
};

export const formatSerialNumber = (num) => {
  return String(num || 1).padStart(5, "0");
};

export async function generateCertificatePDF({
  student,
  event,
  registration,
  type = "participation", // "winner" | "participation"
}) {
  const isWinner = type === "winner";

  // Template filename
  const templateFileName = isWinner
    ? "winnersCertificate.png"
    : "participationCertificate.png";
  const templatePath = path.join(CERT_TEMPLATES_DIR, templateFileName);

  // Read template image buffer
  const imageBytes = await fs.readFile(templatePath);

  // Create PDF Document
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  // Embed Background Image
  const pngImage = await pdfDoc.embedPng(imageBytes);
  const imgWidth = pngImage.width;
  const imgHeight = pngImage.height;

  // Add landscape page exactly matching image dimensions (2000 x 1414)
  const page = pdfDoc.addPage([imgWidth, imgHeight]);

  // Draw background image
  page.drawImage(pngImage, {
    x: 0,
    y: 0,
    width: imgWidth,
    height: imgHeight,
  });

  // Fonts
  let primaryFont;
  try {
    const fontPath = path.join(FONTS_DIR, "NewRocker-Regular.ttf");
    const fontBytes = await fs.readFile(fontPath);
    primaryFont = await pdfDoc.embedFont(fontBytes);
  } catch (err) {
    primaryFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  }

  const timesBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const timesRegular = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Data strings
  const studentName = (student.full_name || student.username || "").toUpperCase();
  const course = (student.course || "B.Tech").toUpperCase();
  const branch = (student.branch || "").toUpperCase();
  const courseBranch = branch ? `${course} - ${branch}` : course;
  const urn = (student.urn || student.crn || "—").toUpperCase();
  const eventName = (event.event_name || "Athletic Event").toUpperCase();
  const positionText = getPositionText(registration.position);
  const serialNoFormatted = formatSerialNumber(
    registration.certificate_serial_number || 1
  );

  // Color tokens
  const darkInk = rgb(0.12, 0.1, 0.08); // Dark contrast ink
  const bronzeGold = rgb(0.65, 0.42, 0.15); // Rich warm bronze/gold

  /* ------------------- ACCURATE TEMPLATE POSITIONING ------------------- */

  // 1. Serial Number (fills next to printed Sr. No. at top right)
  // Positioned on the line at top right
  page.drawText(serialNoFormatted, {
    x: 1720,
    y: 1320,
    size: 26,
    font: helveticaBold,
    color: darkInk,
  });

  // 2. Student Name (resting on the line after "Mr./Ms.")
  // "Mr./Ms." is printed on left ~X: 250, line extends to ~1750
  // Centered over the blank line area (X: 350 to 1750, center = ~1050)
  const nameFontSize = 64;
  page.drawText(studentName, {
    x: 700,
    y: 650,
    size: nameFontSize,
    font: timesBold,
    color: darkInk,
  });

  // 3. Course and Branch (resting on the line after "Branch")
  // "Branch" is printed on left ~X: 250 to 360, line extends to ~X: 1100
  // Center of Branch line area is ~X: 730
  const branchFontSize = 32;
  page.drawText(courseBranch, {
    x: 380,
    y: 530,
    size: branchFontSize,
    font: timesBold,
    color: darkInk,
  });

  // 4. University Roll No / URN (resting on the line after "Roll Number")
  // "Roll Number" is printed ~X: 1150 to 1350, line extends to ~X: 1750
  // Center of Roll Number area is ~X: 1550
  const urnFontSize = 32;
  page.drawText(urn, {
    x: 1650,
    y: 530,
    size: urnFontSize,
    font: timesBold,
    color: darkInk,
  });

  // 5. Participated In / Event Name (resting on the line after "Participated In")
  // For winners, we show: "1st Place - <Event Name>"
  // "Participated In" is printed ~X: 250 to 450, line extends to ~X: 1100
  const eventDisplayText = isWinner && positionText
    ? `${positionText} PLACE — ${eventName}`
    : eventName;

  const eventFontSize = eventDisplayText.length > 28 ? 22 : 26;
  const eventWidth = timesBold.widthOfTextAtSize(eventDisplayText, eventFontSize);
  page.drawText(eventDisplayText, {
    x: 700,
    y: 400,
    size: eventFontSize,
    font: timesBold,
    color: isWinner ? bronzeGold : darkInk,
  });

  // 6. Held On Date (resting on the line after "Held On")
  // "Held On" is printed ~X: 1120 to 1260, line extends to ~X: 1750
  let eventDateText = "19th & 20th February";
  if (event.event_date) {
    const d = new Date(event.event_date);
    eventDateText = d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  const dateFontSize = 24;
  const dateWidth = timesBold.widthOfTextAtSize(eventDateText, dateFontSize);
  const dateCenterX = 1520 - dateWidth / 2;
  page.drawText(eventDateText, {
    x: Math.max(1280, dateCenterX),
    y: 462,
    size: dateFontSize,
    font: timesBold,
    color: darkInk,
  });

  // Save and return buffer
  const pdfBytes = await pdfDoc.save();

  return {
    pdfBytes,
    studentName,
    eventName,
    serialNumber: serialNoFormatted,
  };
}
