-- Catálogo inicial: los mismos 12 productos del diseño original. Edítalos luego desde /admin.
insert into public.settings (id) values (true);

insert into public.sizes (id, label, factor_bps, sort) values
  ('s', 'Mini · 4 oz', 6000, 1),
  ('m', 'Classic · 8 oz', 10000, 2),
  ('l', 'Large · 14 oz', 16000, 3);

insert into public.products (slug, name, family, price_cents, wax, bg, style, tag, notes, about, sort) values
  ('sea-salt-sprint', 'Sea Salt Sprint', 'Fresh', 2400, '#cfe3e6', '#e9eef0', 'jar', 'new', 'Sea salt, sage, driftwood', 'Clean and bright, like a window open near the water.', 1),
  ('cedar-court', 'Cedar Court', 'Woody', 2800, '#c9a27a', '#eceae7', 'tin', 'best', 'Cedar, leather, smoke', 'A deep, dry wood scent for long evenings in.', 2),
  ('vanilla-boost', 'Vanilla Boost', 'Sweet', 2200, '#f3e2b8', '#f0ece4', 'jar', 'best', 'Vanilla bean, brown sugar, cream', 'Warm and soft without being sugary.', 3),
  ('rose-runner', 'Rose Runner', 'Floral', 2600, '#e9b8bd', '#f1eaea', 'pillar', 'new', 'Rose, peony, pink pepper', 'A garden rose with a little spice.', 4),
  ('citrus-start', 'Citrus Start', 'Fresh', 2200, '#f4c95d', '#eeede6', 'tin', 'new', 'Grapefruit, lemon, basil', 'A sharp, sunny wake-up for kitchens and desks.', 5),
  ('midnight-oud', 'Midnight Oud', 'Woody', 3400, '#3a3335', '#e6e5e7', 'jar', 'best', 'Oud, amber, black plum', 'Our richest blend. A little goes a long way.', 6),
  ('fig-flex', 'Fig Flex', 'Sweet', 2600, '#8d6a86', '#ece9ed', 'pillar', '', 'Ripe fig, honey, green leaves', 'Jammy fruit with a fresh green edge.', 7),
  ('lavender-recovery', 'Lavender Recovery', 'Floral', 2400, '#b8aedb', '#ebeaf0', 'jar', 'best', 'Lavender, chamomile, oat', 'Made for winding down after a long day.', 8),
  ('rain-layer', 'Rain Layer', 'Fresh', 2400, '#a9bfc9', '#e8ecee', 'pillar', '', 'Petrichor, moss, cucumber', 'The air just after a summer shower.', 9),
  ('pine-trail', 'Pine Trail', 'Woody', 2600, '#6f8a6a', '#e9ece7', 'tin', 'new', 'Pine needle, fir balsam, earth', 'A walk in the forest, without the mud.', 10),
  ('cinnamon-club', 'Cinnamon Club', 'Sweet', 2400, '#b9663f', '#f0eae6', 'jar', '', 'Cinnamon, clove, baked apple', 'Cosy spice for cold weather.', 11),
  ('jasmine-pace', 'Jasmine Pace', 'Floral', 2800, '#f2ead9', '#e7e7e3', 'tin', '', 'Jasmine, neroli, white musk', 'Light, elegant and quietly long-lasting.', 12);
