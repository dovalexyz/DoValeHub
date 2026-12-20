// ===== Configuração do Supabase (banco de dados do Hub) =====
// Depois de criar o projeto no Supabase, cole aqui:
//   SUPABASE_URL:      Project Settings > API > Project URL
//   SUPABASE_ANON_KEY: Project Settings > API > anon public key
// A anon key é PÚBLICA por design (pode ficar no site sem medo):
// quem protege os dados são as regras de segurança (RLS) do banco,
// criadas pelo arquivo supabase-setup.sql.
// Enquanto estiverem vazias, o site funciona no modo local de sempre
// (mural e edições salvos só no navegador de cada visitante).
window.HUB_CONFIG = {
  SUPABASE_URL: "https://uhvnytttegiebuomhucj.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_8JpY1DDvbmfkffHmB81xJQ_F4-rwjEM",
};
