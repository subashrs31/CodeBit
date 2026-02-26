"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function loginWithEmail(formData: {
    email: string;
    password: string;
}) {
    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
    });

    if (error) {
        return { error: error.message };
    }

    redirect("/dashboard");
}

export async function signupWithEmail(formData: {
    email: string;
    password: string;
    name: string;
}) {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
            data: {
                name: formData.name,
            },
        },
    });

    if (error) {
        return { error: error.message };
    }

    // Sync user to Prisma
    if (data.user) {
        await syncUserToPrisma(data.user.id, formData.email, formData.name);
    }

    return { success: "Check your email for a confirmation link." };
}

export async function signOut() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/");
}

export async function resetPasswordRequest(email: string) {
    const supabase = await createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/reset-password`,
    });

    if (error) {
        return { error: error.message };
    }

    return { success: "Password reset email sent." };
}

export async function updatePassword(newPassword: string) {
    const supabase = await createClient();

    const { error } = await supabase.auth.updateUser({
        password: newPassword,
    });

    if (error) {
        return { error: error.message };
    }

    redirect("/dashboard");
}

export async function loginWithMagicLink(email: string) {
    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
            emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
        },
    });

    if (error) {
        return { error: error.message };
    }

    return { success: "Magic link sent! Check your email." };
}

export async function loginWithGitHub() {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: {
            redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
        },
    });

    if (error) {
        return { error: error.message };
    }

    if (data.url) {
        redirect(data.url);
    }
}

export async function syncUserToPrisma(
    supabaseId: string,
    email: string,
    name?: string
) {
    try {
        await prisma.user.upsert({
            where: { supabaseId },
            update: { email, name },
            create: {
                supabaseId,
                email,
                name,
            },
        });
    } catch (error) {
        console.error("Failed to sync user to Prisma:", error);
    }
}

export async function updateProfile(formData: {
    name?: string;
    bio?: string;
}) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { error: "Not authenticated" };
    }

    try {
        await prisma.user.update({
            where: { supabaseId: user.id },
            data: {
                name: formData.name,
                bio: formData.bio,
            },
        });
        return { success: "Profile updated." };
    } catch (error) {
        console.error("Failed to update profile:", error);
        return { error: "Failed to update profile." };
    }
}

export async function uploadAvatar(formData: FormData) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { error: "Not authenticated" };
    }

    const file = formData.get("avatar") as File;
    if (!file) {
        return { error: "No file provided" };
    }

    const fileExt = file.name.split(".").pop();
    const fileName = `${user.id}-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, file, { upsert: true });

    if (uploadError) {
        return { error: uploadError.message };
    }

    const {
        data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(fileName);

    await prisma.user.update({
        where: { supabaseId: user.id },
        data: { avatarUrl: publicUrl },
    });

    return { success: "Avatar uploaded.", url: publicUrl };
}
