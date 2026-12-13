import { Router } from "express";
import { UsersController } from "@/controllers/users-controller";
import { ensureAuthenticated } from "@/middlewares/ensure-authenticated";

const usersRoutes = Router();
const usersController = new UsersController();

usersRoutes.post("/", usersController.create);
usersRoutes.patch("/me", ensureAuthenticated, usersController.updateName);
usersRoutes.patch(
  "/me/password",
  ensureAuthenticated,
  usersController.updatePassword,
);
usersRoutes.get(
  "/me/email/availability",
  ensureAuthenticated,
  usersController.checkEmailAvailability,
);
usersRoutes.patch(
  "/me/email",
  ensureAuthenticated,
  usersController.updateEmail,
);

export { usersRoutes };
