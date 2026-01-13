export type Res<T = Record<string, any>> = {
    status: boolean;
    data?: T;
    message: string;
    error?: any;
    pagination?: {
        total: number;
        currentPage: number;
        totalPages: number;
        limit?: number;
        hasNextPage?: boolean;
        hasPrevPage?: boolean;
    };
};

export type ReqWithAuth<T = Record<string, any>> = T & {
    _id: string;
    email: string;
};

declare module 'express' {
    interface Request {
        User?: ReqWithAuth;
    }
}
