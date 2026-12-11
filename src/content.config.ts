import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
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
    // Versión estructurada del horario para Google (días en inglés de schema.org, horas HH:MM).
    aperturas: z
      .array(z.object({ dias: z.array(z.string()), abre: z.string(), cierra: z.string() }))
      .optional(),
    // Coordenadas aproximadas del local (nivel de calle, OpenStreetMap).
    geo: z.object({ lat: z.number(), lng: z.number() }).optional(),
    zonaServicio: z.array(z.string()),
    marcas: z.array(z.object({ nombre: z.string() })),
    instagram: z.string().url(),
    googleMapsUrl: z.string().url(),
    provisional: z.array(z.string()),
  }),
});

const tiposEquipo = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/tipos-equipo' }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      resumen: z.string(),
      seoTitulo: z.string().max(70),
      // Titular visible (H1): orientado a la búsqueda local, p. ej. "Reparación de autoclaves en Logroño".
      h1: z.string().max(80),
      seoDescripcion: z.string().max(170),
      icono: z.enum(['sillon', 'autoclave', 'rayos', 'compresor', 'aspiracion', 'turbina']),
      orden: z.number().int(),
      provisional: z.boolean().default(false),
      foto: z
        .object({
          src: image(),
          alt: z.string(),
          credito: z.string().optional(),
          creditoUrl: z.string().url().optional(),
        })
        .optional(),
    }),
});

const resenas = defineCollection({
  loader: file('src/content/resenas.json'),
  schema: z.object({
    autor: z.string(),
    texto: z.string().max(600),
    estrellas: z.number().int().min(1).max(5),
    enlace: z.string().url().optional(),
  }),
});

const legales = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/legales' }),
  schema: z.object({
    titulo: z.string(),
    descripcion: z.string().max(170),
    orden: z.number().int(),
    provisional: z.boolean().default(false),
  }),
});

export const collections = { empresa, tiposEquipo, resenas, legales };
