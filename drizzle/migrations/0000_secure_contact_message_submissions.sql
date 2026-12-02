DROP POLICY IF EXISTS "Anyone can submit contact messages" ON public.contact_messages;

CREATE POLICY "Anyone can submit contact messages"
  ON public.contact_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(name) BETWEEN 1 AND 100
    AND char_length(btrim(name)) > 0
    AND char_length(email) BETWEEN 3 AND 255
    AND email = btrim(email)
    AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    AND char_length(message) BETWEEN 1 AND 2000
    AND char_length(btrim(message)) > 0
  );