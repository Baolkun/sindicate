const PROJE = [[/reef|aqua|akvaryum|bal[ıi]k|fish/i, "akvaryum"], [/vivar|terra|teraryum/i, "teraryum"], [/tv|kumanda|remote/i, "televizyon"], [/orgu|örgü|yarn|knit/i, "yumak"], [/^len|lens/i, "lens"], [/foto|photo|camera|kamera/i, "kamera"], [/brain|beyin|mind/i, "beyin"], [/exif|image|resim/i, "cerceve"]];
export const projeEsyasi = (k) => PROJE.find(([r]) => r.test(k || ""))?.[1];
