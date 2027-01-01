(function () {
  const token = String((window.LUNARA_CONFIG || {}).TMDB_TOKEN || '').trim();
  const configured = () => Boolean(token);
  let genrePromise = null;

  async function tmdbRequest(endpoint, params = {}) {
    const u = new URL('https://api.themoviedb.org/3' + endpoint);
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') u.searchParams.set(k, String(v));
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const r = await fetch(u, { headers: { accept: 'application/json', Authorization: 'Bearer ' + token } });
        if (!r.ok) throw Object.assign(Error('TMDB request failed (HTTP ' + r.status + ')'), { status: r.status });
        return await r.json();
      } catch (e) { if (e.status || attempt === 2) throw e; }
    }
  }
  async function genreNames(ids = []) {
    if (!genrePromise) genrePromise = tmdbRequest('/genre/movie/list', { language: 'en-US' }).then(d => Object.fromEntries((d.genres || []).map(g => [g.id, g.name]))).catch(() => ({}));
    const map = await genrePromise;
    return ids.map(id => map[id]).filter(Boolean).join(', ');
  }
  function mapMovie(m, genres = '') {
    return { tmdbId: m.id, title: m.title || m.original_title || 'Untitled', year: m.release_date ? Number(m.release_date.slice(0, 4)) : null,
      releaseDate: m.release_date || '', poster: m.poster_path || '', overview: (m.overview || '').slice(0, 1000),
      director: m.director || '', genre: genres || (Array.isArray(m.genres) ? m.genres.map(g => g.name).join(', ') : ''),
      runtime: m.runtime || null, voteAverage: m.vote_average || null };
  }
  async function search(q) {
    if (!configured()) return { configured: false, results: [] };
    const query = String(q || '').trim().slice(0, 100);
    const d = await tmdbRequest(query ? '/search/movie' : '/movie/popular', query ? { query, include_adult: false, language: 'en-US', page: 1 } : { language: 'en-US', page: 1 });
    const results = await Promise.all((d.results || []).slice(0, 20).map(async m => mapMovie(m, await genreNames(m.genre_ids))));
    return { configured: true, results };
  }
  async function details(id) {
    const d = await tmdbRequest('/movie/' + id, { append_to_response: 'credits', language: 'en-US' });
    return mapMovie({ ...d, director: (d.credits?.crew || []).find(c => c.job === 'Director')?.name || '' });
  }
  window.LunaraTMDB = { configured, search, details };
})();
