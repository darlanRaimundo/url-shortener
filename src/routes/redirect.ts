import { Router } from "express";
import pool from "../services/db";
import redis from "../services/cache";

const router = Router();

router.get("/:slug", async (req, res) => {
  const { slug } = req.params;

  try {
    const cached = await redis.get(`url:${slug}`);
    if (cached) {
      // increment counter in redis
      await redis.incr(`clicks:${slug}`);
      return res.redirect(cached);
    }

    const { rows } = await pool.query(
      "SELECT long_url FROM urls WHERE slug = $1",
      [slug]
    );
    if (rows.length === 0) return res.status(404).send("Not found");

    const longUrl = rows[0].long_url;
    await redis.set(`url:${slug}`, longUrl);
    await redis.incr(`clicks:${slug}`);
    return res.redirect(longUrl);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).send("Internal error");
  }
});

export default router;
