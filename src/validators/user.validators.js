import z from "zod";
import { ROLES } from "../config/roles.js";

export const updateRoleSchema = z.object({
  role: z.enum(Object.values(ROLES), {
    required_error: 'Role is required',
    errorMap: () => ({
      message: `Role must be one of: ${Object.values(ROLES).join(', ')}`,
    }),
  }),
});