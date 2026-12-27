export type LocatorInput =
  | string
  | {
      common?: string[];
      android?: string[];
      ios?: string[];
    };
