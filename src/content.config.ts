import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const empresa = defineCollection({
  loader: file('src/content/empresa.json'),
  schema: z.object({
    nombre: z.string(),
    telefono: z.string(),
    whatsapp: z.string(),
    email: z.string(),
    direccion: z.object({
      calle: z.string(),
      cp: z.string(),
      localidad: z.string(),
      provincia: z.string(),
    }),
    mostrarDireccion: z.boolean(),
    horario: z.array(z.object({ dias: z.string(), horas: z.string() })),
    zonaServicio: z.array(z.string()),
    marcas: z.array(z.object({ nombre: z.string() })),
    instagram: z.string().url(),
    googleMapsUrl: z.string().url(),
    provisional: z.array(z.string()),
  }),
});

export const collections = { empresa };
