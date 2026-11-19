"use server"
import * as argon2 from "argon2";
import { loginSchema } from "@/lib/validation/auth";
import prisma from "../../lib/prisma";
import { createSession } from "@/lib/session";
import { consumeRateLimit, resetRateLimit } from "@/lib/rate-limit";

export async function authenticateUser(formData: unknown) {

    const validated = loginSchema.safeParse(formData);

    if (!validated.success) return { error: "Format data tidak valid" };

    const { username, password } = validated.data;
    const rateLimitKey = `login:${username.toLowerCase()}`

    if (!consumeRateLimit(rateLimitKey, 5, 15 * 60 * 1000)) {
        return { error: "Terlalu banyak percobaan login. Coba lagi nanti." };
    }

    try {

        const user = await prisma.user.findUnique({

            where: { username },
            select: {
                id: true,
                password: true,
                role: true,
                status: true,
            },

        });

        if (
            !user ||
            user.status !== "active" ||
            (user.role !== "owner" && user.role !== "mandor")
        ) {
            return { error: "Username atau Password salah" };
        }

        const isMatch = await argon2.verify(user.password, password);

        if (!isMatch) return { error: "Username atau Password salah" };

        await createSession(
            user.id,
            user.role,
        );

        await prisma.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() },
        })
        resetRateLimit(rateLimitKey)

        return { success: true, role: user.role };

    } catch (err) {

        console.error(err); 

        return { error: "Terjadi kesalahan sistem" };
    }

}
