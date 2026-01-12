import type { Express } from "express";
import { authStorage } from "./storage";
import { isAuthenticated, isLoggedIn } from "./replitAuth";

// Register auth-specific routes
export function registerAuthRoutes(app: Express): void {
  // Get current authenticated user (for admin users)
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await authStorage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get user ID for setup (any logged in user)
  app.get("/api/auth/me", isLoggedIn, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      res.json({ userId });
    } catch (error) {
      console.error("Error fetching user ID:", error);
      res.status(500).json({ message: "Failed to fetch user ID" });
    }
  });
}
