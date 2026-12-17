const MENU_URL =
  'https://raw.githubusercontent.com/Meta-Mobile-Developer-PC/Working-With-Data-API/main/capstone.json';
const IMAGES_URL =
  'https://github.com/Meta-Mobile-Developer-PC/Working-With-Data-API/blob/main/images';

export type RemoteMenuItem = {
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
};

/** Descarga el menú del servidor remoto. */
export async function fetchMenu(): Promise<RemoteMenuItem[]> {
  const response = await fetch(MENU_URL);
  if (!response.ok) throw new Error(`El servidor del menú respondió ${response.status}`);
  const json = (await response.json()) as { menu: RemoteMenuItem[] };
  return json.menu;
}

// En el repositorio del curso estas dos fotos son archivos completamente negros (y la
// del postre además tiene otro nombre). null = mostrar un ícono. Para usar tus fotos,
// ponlas en assets/images y cambia null por require('@assets/images/tu-foto.jpg').
const REPLACEMENTS: Record<string, number | null> = {
  'grilledFish.jpg': null,
  'lemonDessert.jpg': null,
};

export function menuImageSource(fileName: string): string | number | null {
  if (fileName in REPLACEMENTS) return REPLACEMENTS[fileName];
  return `${IMAGES_URL}/${encodeURIComponent(fileName)}?raw=true`;
}
