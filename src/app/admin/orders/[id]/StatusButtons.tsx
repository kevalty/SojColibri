'use client';

import { ActionForm } from '@/components/ActionForm';
import type { Status } from '@/lib/shop';
import { setOrderStatus } from '../../actions';

const ACTION: Partial<Record<Status, string>> = {
  paid: 'Marcar como pagado',
  shipped: 'Marcar como enviado',
  delivered: 'Marcar como entregado',
  cancelled: 'Cancelar pedido',
};

export function StatusButtons({ id, options }: { id: string; options: Status[] }) {
  return (
    <div className="row">
      {options.map((status) => (
        <ActionForm
          key={`${id}-${status}`}
          action={async (state, form) => {
            // cancelar no se puede deshacer
            if (status === 'cancelled' && !confirm('¿Cancelar este pedido? No se puede deshacer.')) return state;
            return setOrderStatus(state, form);
          }}
          submit={ACTION[status]!}
          buttonClass={status === 'cancelled' ? 'white' : ''}
        >
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value={status} />
        </ActionForm>
      ))}
    </div>
  );
}
