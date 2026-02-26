"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

interface UserState {
    user: User | null;
    loading: boolean;
    error: string | null;
}

export function useUser() {
    const [state, setState] = useState<UserState>({
        user: null,
        loading: true,
        error: null,
    });

    const supabase = createClient();

    const fetchUser = useCallback(async () => {
        try {
            const {
                data: { user },
                error,
            } = await supabase.auth.getUser();
            if (error) throw error;
            setState({ user, loading: false, error: null });
        } catch (error) {
            setState({
                user: null,
                loading: false,
                error: (error as Error).message,
            });
        }
    }, [supabase.auth]);

    useEffect(() => {
        fetchUser();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setState({
                user: session?.user ?? null,
                loading: false,
                error: null,
            });
        });

        return () => subscription.unsubscribe();
    }, [supabase.auth, fetchUser]);

    const signOut = async () => {
        await supabase.auth.signOut();
        setState({ user: null, loading: false, error: null });
    };

    return {
        user: state.user,
        loading: state.loading,
        error: state.error,
        signOut,
        refresh: fetchUser,
    };
}
