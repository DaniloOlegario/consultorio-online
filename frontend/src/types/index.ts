export interface User{
    id: number;
    nome: string;
    email: string;
    celular: string;
}

export interface AuthResponse{
    access_token: string;
    token_type: string;
}