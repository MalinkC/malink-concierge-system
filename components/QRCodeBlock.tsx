"use client";

import { QRCodeSVG } from "qrcode.react";

export function QRCodeBlock({ value }: { value: string }) {
  return (
    <div className="qr-card">
      <QRCodeSVG value={value} size={154} bgColor="#f5fbfa" fgColor="#071111" level="M" />
      <small>QR unico del pass</small>
    </div>
  );
}
