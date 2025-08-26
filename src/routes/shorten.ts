import { Router } from "express";
import { nanoid } from "nanoid";
import pool from "../services/db";
import redis from "../services/cache";

const router = Router();

router.post("/", async (req, res) => {
  const { url, customSlug } = req.body;
  if (!url) return res.status(400).json({ error: "url is required" });

  const slug = customSlug || nanoid(8);

  try {
    await pool.query("INSERT INTO urls (slug, long_url) VALUES ($1, $2)", [
      slug,
      url,
    ]);
    await redis.set(`url:${slug}`, url);
    return res.status(201).json({ slug });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: "internal error" });
  }
});

// Nova rota: retorna a URL longa para um slug sem fazer redirect
router.get('/:slug', async (req, res) => {
  const { slug } = req.params;
  try {
    const cached = await redis.get(`url:${slug}`);
    if (cached) return res.json({ slug, url: cached });

    const { rows } = await pool.query('SELECT long_url FROM urls WHERE slug = $1', [slug]);
    if (rows.length === 0) return res.status(404).json({ error: 'not found' });

    const longUrl = rows[0].long_url;
    // cacheia para próximas consultas
    await redis.set(`url:${slug}`, longUrl);
    return res.json({ slug, url: longUrl });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: 'internal error' });
  }
});

export default router;
