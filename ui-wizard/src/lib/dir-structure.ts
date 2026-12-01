/** A folder and the folders inside it. */
export type DirStructure = {
  fullPath: string;
  /** False: the folders inside have not been read yet, and `children` is empty. */
  isLoaded: boolean;
  children: DirStructure[];
};
