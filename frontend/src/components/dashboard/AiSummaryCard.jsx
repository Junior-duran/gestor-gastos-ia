import { useCallback, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useAsyncData } from '../../hooks/useAsyncData';
import { getAiStatus, getAiSummary } from '../../services/ai';
import { getErrorMessage } from '../../services/apiError';
import { Alert, Button, Card } from '../ui';

const ALERT_STYLES = {
  exceeded: 'border-red-500/40 bg-red-500/10 text-red-300',
  warning: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
};

function describeStatus({ data, loading }) {
  if (loading) return { text: 'Comprobando IA…', color: 'bg-zinc-500' };
  if (data?.ready) return { text: 'IA lista', color: 'bg-emerald-400' };
  if (!data?.reachable) return { text: 'IA no disponible', color: 'bg-red-400' };
  const missing = Object.values(data.models)
    .filter((model) => !model.installed)
    .map((model) => model.name);
  return { text: `Falta instalar: ${missing.join(', ')}`, color: 'bg-amber-400' };
}

function AiStatusBadge() {
  const { text, color } = describeStatus(useAsyncData(getAiStatus));
  return (
    <span className="inline-flex items-center gap-2 text-xs text-zinc-400">
      <span className={`h-2 w-2 rounded-full ${color}`} aria-hidden="true" />
      {text}
    </span>
  );
}

function SummaryResult({ report }) {
  return (
    <div className="space-y-3 text-sm">
      <p className="text-zinc-200">{report.summary}</p>
      {report.alerts.map((alert) => (
        <p
          key={alert.category}
          className={`rounded-lg border px-3 py-2 ${ALERT_STYLES[alert.level]}`}
        >
          {alert.message}
        </p>
      ))}
      {report.recommendations.length > 0 && (
        <ul className="list-disc space-y-1 pl-5 text-zinc-300">
          {report.recommendations.map((recommendation) => (
            <li key={recommendation}>{recommendation}</li>
          ))}
        </ul>
      )}
      {report.aiError && <Alert>{`Sin recomendaciones: ${report.aiError}`}</Alert>}
    </div>
  );
}

// Se genera a petición del usuario: cada llamada usa el modelo local y guarda el resultado.
export default function AiSummaryCard({ period }) {
  const [state, setState] = useState({ report: null, loading: false, error: '' });

  const generate = useCallback(async () => {
    setState({ report: null, loading: true, error: '' });
    try {
      setState({ report: await getAiSummary(period), loading: false, error: '' });
    } catch (requestError) {
      setState({ report: null, loading: false, error: getErrorMessage(requestError) });
    }
  }, [period]);

  return (
    <Card title="Resumen con IA" action={<AiStatusBadge />}>
      <div className="space-y-4">
        {state.report && <SummaryResult report={state.report} />}
        {!state.report && !state.error && (
          <p role="status" className="text-sm text-zinc-400">
            {state.loading
              ? 'Analizando tus gastos; puede tardar hasta 90 segundos.'
              : 'Obtén un resumen del mes, alertas de presupuesto y consejos de ahorro.'}
          </p>
        )}
        <Alert>{state.error}</Alert>
        <Button variant="secondary" loading={state.loading} onClick={generate}>
          {!state.loading && <Sparkles className="h-4 w-4" aria-hidden="true" />}
          {state.report ? 'Volver a generar' : 'Generar resumen'}
        </Button>
      </div>
    </Card>
  );
}
