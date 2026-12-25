import React from 'react';
import { ShieldCheck, FileText, Cookie, Database, Scale, Mail } from 'lucide-react';

function Section({ icon: Icon, title, children }) {
  return (
    <section className="lumina-card p-5 sm:p-6 space-y-3">
      <h2 className="text-[15px] font-semibold text-[#202D29] flex items-center gap-2">
        <Icon className="w-4 h-4 text-[#1E5B50]" strokeWidth={1.75} />
        {title}
      </h2>
      <div className="text-[13px] text-[#5C6B63] space-y-2 leading-relaxed">{children}</div>
    </section>
  );
}

// Política de privacidade e termos de uso do Lumina (LGPD).
export function PrivacyPage() {
  return (
    <div className="max-w-[820px] mx-auto space-y-5">
      <div className="space-y-2">
        <h1 className="text-[20px] font-semibold text-[#202D29] tracking-tight">
          Privacidade e Termos de Uso
        </h1>
        <p className="text-[13px] text-[#5C6B63]">
          Última atualização: dezembro de 2026. Este documento explica, de forma simples, quais
          dados o Lumina usa, por quê, e quais são seus direitos.
        </p>
      </div>

      <Section icon={ShieldCheck} title="Quem é responsável pelos dados">
        <p>
          O Lumina é um projeto de <strong>Felipe Soares</strong>, responsável pelo tratamento dos
          dados do sistema. Para questões sobre privacidade, use o contato de suporte no rodapé
          (WhatsApp) ou o e-mail informado no cadastro da sua conta.
        </p>
      </Section>

      <Section icon={Database} title="Quais dados são usados e por quê">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Dados de conta:</strong> nome, e-mail e senha (armazenada apenas como hash
            bcrypt, nunca em texto legível) — para autenticar você no sistema.
          </li>
          <li>
            <strong>Dados financeiros da igreja:</strong> membros, lançamentos, comprovantes,
            conciliações e registros de auditoria — para prestar a função principal do app.
          </li>
          <li>
            <strong>Sessão:</strong> um token de acesso com validade de 8 horas, guardado no seu
            navegador para manter você logado.
          </li>
        </ul>
        <p>
          <strong>Usamos apenas o necessário.</strong> Não coletamos localização, contatos do
          seu dispositivo, nem dados de terceiros fora do que a igreja cadastra.
        </p>
      </Section>

      <Section icon={Cookie} title="Cookies e rastreamento">
        <p>
          O Lumina <strong>não usa cookies de rastreamento, analytics ou publicidade</strong>. O
          único armazenamento local usado é o token de sessão (localStorage do navegador),
          necessário para você permanecer logado. Ao sair da conta, esse dado é removido.
        </p>
        <p>
          Não há embeds de terceiros (vídeos, mapas, redes sociais) nem scripts de rastreamento
          de nenhum tipo.
        </p>
      </Section>

      <Section icon={FileText} title="Como os dados são armazenados e protegidos">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Os dados ficam no banco de dados PostgreSQL hospedado no <strong>Neon</strong> e no
            serviço de hospedagem <strong>Vercel</strong> — provedores de infraestrutura que
            tratam os dados apenas para operar o serviço.
          </li>
          <li>
            Senhas são protegidas com hash bcrypt; as consultas ao banco usam parâmetros para
            evitar injeção; as sessões expiram em 8 horas.
          </li>
          <li>
            O acesso aos dados financeiros exige entrada no <strong>espaço da igreja com código
            de convite</strong> — sem o código, ninguém acessa dados de nenhuma igreja.
          </li>
        </ul>
      </Section>

      <Section icon={Scale} title="Seus direitos (LGPD)">
        <p>Como titular dos dados, você pode, a qualquer momento:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Confirmar quais dados seus estão no sistema;</li>
          <li>Solicitar correção de dados incorretos;</li>
          <li>Solicitar a exclusão da sua conta e dos dados associados;</li>
          <li>Revogar o acesso (sair da conta ou pedir ao responsável pelo espaço).</li>
        </ul>
        <p>
          Para exercer esses direitos, fale com a pessoa responsável pelo espaço da igreja ou use
          o suporte no rodapé.
        </p>
      </Section>

      <Section icon={Mail} title="Termos de uso">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            O Lumina é uma ferramenta de apoio à organização financeira da igreja. Ele{' '}
            <strong>não substitui o sistema oficial da denominação</strong> (PROMESSA MAIS); a
            transferência dos dados continua manual.
          </li>
          <li>
            Cada pessoa é responsável por preservar a confidencialidade da sua senha e do código
            de acesso do espaço da igreja.
          </li>
          <li>
            Os lançamentos e comprovantes são de responsabilidade de quem os registra; confira os
            valores antes do fechamento mensal.
          </li>
          <li>
            Este documento pode ser atualizado; a versão vigente é sempre a publicada nesta página.
          </li>
        </ul>
      </Section>

      <p className="text-xs text-[#718078] text-center pt-2">
        Dúvidas sobre privacidade ou termos? Use o suporte via WhatsApp no rodapé.
      </p>
    </div>
  );
}
