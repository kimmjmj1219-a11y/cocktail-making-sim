/* GitHub(단독 실행) 버전 전용: 랭킹 순위표를 Supabase에 저장한다.
 * claude.ai 버전에는 들어가지 않는다 (그쪽은 claude.ai 공유 저장소를 쓴다).
 * 키는 공개용(publishable) 키. 보안은 Supabase의 행 단위 보안(RLS) 규칙이 맡는다:
 *   누구나 읽기, 익명 로그인한 사람은 자기 행(user_id = auth.uid())만 추가·수정. */
(function (root) {
  const URL = 'https://ethwfmtiqhwspaknywqn.supabase.co';
  const KEY = 'sb_publishable_f_qpJhMwhRz29iQWTgwq8Q_xVyz4Pnj';
  root.BAR_ONLINE = {
    client: null, uid: null,
    async init() {
      if (!root.supabase || !root.supabase.createClient) throw new Error('sdk_missing');
      this.client = root.supabase.createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true } });
      try {
        let { data } = await this.client.auth.getSession();
        let session = data && data.session;
        if (!session) {
          const r = await this.client.auth.signInAnonymously();
          if (r.error) throw r.error;
          session = r.data.session;
        }
        this.uid = session && session.user ? session.user.id : null;
      } catch (e) { this.uid = null; } // 익명 로그인이 꺼져 있으면 읽기만 가능
      return { myId: this.uid, canPost: !!this.uid };
    },
    async top(n = 50) {
      const { data, error } = await this.client.from('ranking').select('user_id,name,score,rank,at')
        .order('score', { ascending: false }).order('at', { ascending: true }).limit(n);
      if (error) throw error;
      return (data || []).map((r) => ({ id: r.user_id, name: r.name, score: r.score, rank: r.rank, at: r.at }));
    },
    async mine() {
      const { data, error } = await this.client.from('ranking').select('score').eq('user_id', this.uid).maybeSingle();
      if (error) throw error;
      return data;
    },
    async post(body) {
      const { error } = await this.client.from('ranking').upsert({ user_id: this.uid, ...body });
      if (error) throw error;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
