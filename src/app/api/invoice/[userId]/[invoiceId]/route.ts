import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/connectDB";
import { jsPDF } from "jspdf";
import SettingModel, { ISettings } from "@/models/Settings.model";
import InvoiceModel, { IInvoice } from "@/models/invoice.model";
import { format } from "date-fns";
import currencyFormat from "@/lib/CurrencyFormate";
import { currencyOption, TCurrencyKey } from "@/lib/utils";
import { AmiriBase64 } from "@/lib/fonts/amiri-base64";
import { smartText } from "@/lib/arabicHelper"; // ✅ NEW IMPORT
import { auth } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ invoiceId: string; userId: string }> },
) {
  try {
    const { userId, invoiceId } = await params;
    
    // --- Auth check ---
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Make sure the logged-in user can only access their own invoices
    if (session.user.id !== userId) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await connectDB();
    const settings: ISettings | null = await SettingModel.findOne({
      userId: userId,
    });
    const invoice: IInvoice | null = await InvoiceModel.findById(invoiceId);

    if (!invoice) {
      return NextResponse.json(
        { message: "No invoice found" },
        { status: 404 },
      );
    }

    if (!settings) {
      return NextResponse.json(
        { message: "Please add logo and signature in setting section" },
        { status: 400 },
      );
    }

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    // Add Arabic font
    doc.addFileToVFS("Amiri-Regular.ttf", AmiriBase64);
    doc.addFont("Amiri-Regular.ttf", "Amiri", "normal");
    doc.addFont("Amiri-Regular.ttf", "Amiri", "bold");

    const FULL_WIDTH = 210;
    const PAGE_HEIGHT = 297;
    const MARGIN = 10;
    const COLOR_CODE = "#000000";

    // Helper function for bilingual text
    const bilingualText = (
      fr: string,
      ar: string,
      x: number,
      y: number,
      options?: any,
    ) => {
      // French (left-aligned or as specified)
      doc.setFont("times", "normal");
      doc.text(fr, x, y, options);

      // Arabic (right-aligned)
      doc.setFont("Amiri", "normal");
      const arX = options?.align === "right" ? x : FULL_WIDTH - MARGIN;
      doc.text(ar, arX, y, { ...options, align: "right" });
    };

    // Header - FACTURE / فاتورة
    doc.setFontSize(20);
    doc.setFont("times", "bold");
    doc.text("FACTURE", FULL_WIDTH / 2 - 25, 20);

    doc.setFont("Amiri", "bold");
    doc.setFontSize(18);
    doc.text("فاتورة", FULL_WIDTH / 2 + 25, 20);

    // Invoice Number
    doc.setFontSize(10);
    doc.setFont("times", "normal");
    doc.text(`N° ${invoice.invoice_no}`, FULL_WIDTH / 2, 26, {
      align: "center",
    });
    doc.setFont("Amiri", "normal");
    doc.text("عدد", FULL_WIDTH / 2 + 15, 26);

    // Date section
    const dateStr = format(invoice.invoice_date, "dd/MM/yyyy");
    doc.setFont("times", "normal");
    doc.text(`Date: ${dateStr}`, 15, 35);
    doc.setFont("Amiri", "normal");
    doc.text("التاريخ:", 50, 35);

    // Fournisseur / المورد (Supplier) - Left side
    doc.setFont("times", "bold");
    doc.text("Fournisseur:", 15, 45);
    doc.setFont("Amiri", "bold");
    doc.text("المورد:", 50, 45);

    
    doc.setFont("Amiri", "normal");
    doc.setFontSize(10);
    doc.text(smartText(invoice.from.name), 15, 52);
    doc.setFontSize(8);
    doc.text(smartText(invoice.from.address1), 15, 57);
    if (invoice.from.address2)
      doc.text(smartText(invoice.from.address2), 15, 61);
    if (invoice.from.address3)
      doc.text(smartText(invoice.from.address3), 15, 65);

    // Client / العميل (Client) - Right side
    doc.setFontSize(10);
    doc.setFont("times", "bold");
    doc.text("Client:", FULL_WIDTH - 80, 45);
    doc.setFont("Amiri", "bold");
    doc.text("الحريف:", FULL_WIDTH - 15, 45, { align: "right" });

    // ✅ FIX: Use Amiri font + smartText for all dynamic client fields
    doc.setFont("Amiri", "normal");
    doc.setFontSize(10);
    doc.text(smartText(invoice.to.full_name), FULL_WIDTH - 80, 52);
    doc.setFontSize(8);
    doc.text(smartText(invoice.to.address), FULL_WIDTH - 80, 57);
    if (invoice.to.address2)
      doc.text(smartText(invoice.to.address2), FULL_WIDTH - 80, 61);
    if (invoice.to.address3)
      doc.text(smartText(invoice.to.address3), FULL_WIDTH - 80, 65);

    // Table Header
    const TABLE_TOP = 75;
    const COL_QTE = 20;
    const COL_DESIGNATION = 90;
    const COL_PU = 140;
    const COL_MONTANT = 185;

    // Draw table header with border
    doc.setDrawColor(0);
    doc.setLineWidth(0.5);
    doc.rect(MARGIN, TABLE_TOP, FULL_WIDTH - 2 * MARGIN, 10);

    // Header line
    doc.line(MARGIN, TABLE_TOP + 10, FULL_WIDTH - MARGIN, TABLE_TOP + 10);

    // Column headers - Bilingual
    doc.setFontSize(9);

    // Quantity
    doc.setFont("times", "bold");
    doc.text("Qté", COL_QTE, TABLE_TOP + 7);
    doc.setFont("Amiri", "bold");
    doc.text("الكمية", COL_QTE + 15, TABLE_TOP + 7);

    // Designation
    doc.setFont("times", "bold");
    doc.text("Désignations", COL_DESIGNATION - 30, TABLE_TOP + 7);
    doc.setFont("Amiri", "bold");
    doc.text("البيانات", COL_DESIGNATION + 20, TABLE_TOP + 7);

    // Unit Price
    doc.setFont("times", "bold");
    doc.text("P.U.", COL_PU, TABLE_TOP + 7);
    doc.setFont("Amiri", "bold");
    doc.text("سعر الوحدة", COL_PU + 15, TABLE_TOP + 7);

    // Amount
    doc.setFont("times", "bold");
    doc.text("Montant", COL_MONTANT - 10, TABLE_TOP + 7);
    doc.setFont("Amiri", "bold");
    doc.text("المبلغ", COL_MONTANT + 10, TABLE_TOP + 7, { align: "right" });

    // Vertical lines for columns
    doc.line(COL_QTE + 25, TABLE_TOP, COL_QTE + 25, TABLE_TOP + 10);
    doc.line(
      COL_DESIGNATION + 40,
      TABLE_TOP,
      COL_DESIGNATION + 40,
      TABLE_TOP + 10,
    );
    doc.line(COL_PU + 35, TABLE_TOP, COL_PU + 35, TABLE_TOP + 10);

    // Items
    let currentY = TABLE_TOP + 15;
    doc.setFontSize(9);

    invoice.items.forEach((item, index) => {
      // Draw row border
      doc.rect(MARGIN, currentY - 5, FULL_WIDTH - 2 * MARGIN, 8);

      // Vertical lines
      doc.line(COL_QTE + 25, currentY - 5, COL_QTE + 25, currentY + 3);
      doc.line(
        COL_DESIGNATION + 40,
        currentY - 5,
        COL_DESIGNATION + 40,
        currentY + 3,
      );
      doc.line(COL_PU + 35, currentY - 5, COL_PU + 35, currentY + 3);

      // Quantity (always a number, no need for smartText)
      doc.setFont("times", "normal");
      doc.text(`${item.quantity}`, COL_QTE + 5, currentY);

      // ✅ FIX: Item name with Amiri font + smartText
      doc.setFont("Amiri", "normal");
      doc.text(smartText(item.item_name), COL_DESIGNATION - 35, currentY);

      // Unit Price (always a number)
      doc.setFont("times", "normal");
      doc.text(`${item.price}`, COL_PU + 5, currentY);

      // Total (always a number)
      doc.text(`${item.total}`, COL_MONTANT - 5, currentY, { align: "right" });

      currentY += 8;
    });

    // Totals section
    currentY += 5;
    const totalsX = 130;

    // Subtotal
    doc.setFont("times", "normal");
    doc.text("Total HT:", totalsX, currentY);
    doc.text(`${invoice.sub_total}`, COL_MONTANT - 5, currentY, {
      align: "right",
    });
    currentY += 6;

    // Discount
    if (invoice.discount) {
      doc.text("Remise:", totalsX, currentY);
      doc.text(`${invoice.discount}`, COL_MONTANT - 5, currentY, {
        align: "right",
      });
      currentY += 6;
    }

    // Tax
    let taxAmount = 0;
    if (invoice.tax_percentage) {
      const subtotalAfterDiscount = invoice.sub_total - (invoice.discount || 0);
      taxAmount =
        (subtotalAfterDiscount * Number(invoice.tax_percentage)) / 100;
      doc.text(`TVA (${invoice.tax_percentage}%):`, totalsX, currentY);
      doc.text(`${taxAmount.toFixed(2)}`, COL_MONTANT - 5, currentY, {
        align: "right",
      });
      currentY += 6;
    }

    // Total TTC
    const totalAmount = invoice.sub_total - (invoice.discount || 0) + taxAmount;
    doc.setFont("times", "bold");
    doc.setFontSize(11);
    doc.text("Total TTC:", totalsX, currentY);
    doc.text(`${totalAmount.toFixed(2)}`, COL_MONTANT - 5, currentY, {
      align: "right",
    });

    // Amount in words (simplified)
    currentY += 10;
    doc.setFontSize(10);
    doc.setFont("times", "italic");
    doc.text(`Arrêté la présente facture à la somme de: `, 15, currentY);
    doc.setFontSize(15);
    doc.text(`${totalAmount.toFixed(2)} TND`, FULL_WIDTH / 2 - 10, currentY);
    doc.setFontSize(10);
    doc.setFont("Amiri", "normal");
    doc.text("أوقفت هذه الفاتورة بقيمة", FULL_WIDTH - 15, currentY, {
      align: "right",
    });

    // Signature section
    currentY += 15;
    doc.setFont("times", "bold");
    doc.text("Le Fournisseur", 15, currentY);
    doc.setFont("Amiri", "bold");
    doc.text("المورد", 50, currentY);

    if (settings.signature?.image) {
      doc.addImage(settings.signature.image, 15, currentY + 5, 40, 20);
    }

    if (settings.signature?.name) {
      // ✅ FIX: Use Amiri font + smartText for signature name
      doc.setFont("Amiri", "normal");
      doc.text(smartText(settings.signature.name), 15, currentY + 30);
    }

    // Notes
    if (invoice.notes) {
      currentY += 35;
      doc.setFont("times", "bold");
      doc.text("Notes:", 15, currentY);
      // ✅ FIX: Use Amiri font + smartText for notes
      doc.setFont("Amiri", "normal");
      doc.text(smartText(invoice.notes), 15, currentY + 5);
    }

    const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

    return new NextResponse(pdfBuffer, {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": "inline",
      },
    });
  } catch (error: any) {
    console.log(error);
    return NextResponse.json({
      message: error?.message || "Something went wrong",
    });
  }
}
