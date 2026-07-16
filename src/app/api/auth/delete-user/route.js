import { NextResponse } from "next/server";
import { deleteUser, verifyIdToken } from "@/lib/firebase-admin";
import { adminDb } from "@/lib/firebase-admin";

export async function DELETE(request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const idToken = authHeader.replace("Bearer ", "").trim();
    let decoded;
    try {
      decoded = await verifyIdToken(idToken);
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const uid = decoded.uid;

    await adminDb.runTransaction(async (transaction) => {
      const collections = [
        "cart",
        "wishlist",
        "orders",
        "contactMessages",
        "customPrintingRequests",
      ];

      for (const collectionName of collections) {
        const snapshot = await transaction.get(adminDb.collection(collectionName).where("userId", "==", uid));
        snapshot.docs.forEach((doc) => transaction.delete(doc.ref));
      }

      transaction.delete(adminDb.collection("users").doc(uid));
    });

    await deleteUser(idToken);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Delete user failed:", error);
    }
    return NextResponse.json({ error: error.message || "Unable to delete user" }, { status: 500 });
  }
}