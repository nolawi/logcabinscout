export declare function splitLocation(location: string | null | undefined): { town: string; state: string; code: string };
export declare function cabinSlug(cabin: { title: string; location: string }): string;
export declare function cabinPath(cabin: { title: string; location: string }): string;
export declare function assertUniqueSlugs(listings: ReadonlyArray<{ id: string; title: string; location: string }>): void;
