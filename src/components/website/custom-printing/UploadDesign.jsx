"use client";

import Image from "next/image";

export default function UploadDesign({ fileName = "", preview = "" }) {
  return (
    <div style={{ border: "1px dashed #999999", borderRadius: "8px", padding: "16px", textAlign: "center" }}>
      <p style={{ margin: 0 }}>{fileName || "Upload your design to preview it here."}</p>
      {preview && <Image src={preview} alt="Uploaded design preview" width={160} height={160} style={{ maxWidth: "160px", marginTop: "12px" }} />}
    </div>
  );
}
