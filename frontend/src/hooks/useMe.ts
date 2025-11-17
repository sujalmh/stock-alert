import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { endpoints, type Me } from '@/lib/api';

export function useMe() {
    const qc = useQueryClient();

    const meQuery = useQuery({
        queryKey: ['me'],
        queryFn: () => endpoints.me(),
    });

    const login = useMutation({
        mutationFn: endpoints.login,
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ['me'] });
        },
    });

    const signup = useMutation({
        mutationFn: endpoints.signup,
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ['me'] });
        },
    });

    const logout = useMutation({
        mutationFn: endpoints.logout,
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ['me'] });
        },
    });

    return { meQuery, login, signup, logout };
}
