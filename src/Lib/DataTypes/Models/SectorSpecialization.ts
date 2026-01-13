export type SectorSpecializationModelType<T> = T & {
    name: string;
    status: 'active' | 'inactive';
};
