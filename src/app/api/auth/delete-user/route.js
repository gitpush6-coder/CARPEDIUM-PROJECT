import { adminAuth, adminDb } from "@/lib/firebase-admin";

export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length)
      : "";
    const { uid } = await request.json();

    if (!uid) {
      return Response.json(
        { error: "User ID (uid) is required" },
        { status: 400 }
      );
    }

    if (!adminAuth || !adminDb) {
      return Response.json(
        { error: "Firebase Admin not initialized. Please check environment variables." },
        { status: 500 }
      );
    }

    if (!token) {
      return Response.json(
        { error: "Admin authorization token is required" },
        { status: 401 }
      );
    }

    const decodedToken = await adminAuth.verifyIdToken(token);
    const adminSnapshot = await adminDb.collection("users").doc(decodedToken.uid).get();
    const adminRole = adminSnapshot.exists ? adminSnapshot.data()?.role : null;

    if (adminRole !== "ADMIN") {
      return Response.json(
        { error: "Admins only" },
        { status: 403 }
      );
    }

    // Delete user from Firebase Authentication
    await adminAuth.deleteUser(uid);

    // Also delete user from Firestore
    await adminDb.collection("users").doc(uid).delete();

    return Response.json(
      { message: "User deleted successfully from Firebase Authentication and Firestore" },
      { status: 200 }
    );
  } catch (error) {
    // Return success even if user not found in Auth (might already be deleted)
    if (error.code === "auth/user-not-found") {
      // Try to delete from Firestore even if Auth user not found
      try {
        await adminDb.collection("users").doc(uid).delete();
      } catch (firestoreError) {
        // Ignore Firestore errors if Auth user not found
      }
      return Response.json(
        { message: "User already deleted or not found in Authentication" },
        { status: 200 }
      );
    }

    return Response.json(
      { error: error.message || "Failed to delete user from Authentication" },
      { status: 500 }
    );
  }
}
