import FormCard from '@/components/forms/form-card';
import EditRepairOrderInputs, {
    EditRepairOrderInputsProps,
} from '@/components/service-associated/form-inputs/repair-order/edit-inputs';
import { index, update } from '@/routes/repair_orders';
import { Form, Head } from '@inertiajs/react';
import { Engine } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type Props = Omit<EditRepairOrderInputsProps, 'errors'>;

export default function RepairOrderEdit({
    repairOrder,
    appointments,
    mechanics,
    services,
    parts,
    canManage,
}: Props) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('forms.edit_repair_order')} />

            <Form {...update.form(repairOrder.id)}>
                {({ processing, errors }) => (
                    <FormCard
                        title={t('forms.edit_repair_order')}
                        description={t('forms.edit_repair_order_description')}
                        icon={<Engine className="size-6" />}
                        backUrl={index.url()}
                        backLabel={t('forms.back_to_repair_orders')}
                        submitLabel={t('forms.update_repair_order')}
                        processing={processing}
                    >
                        <EditRepairOrderInputs
                            repairOrder={repairOrder}
                            appointments={appointments}
                            mechanics={mechanics}
                            errors={errors}
                            services={services}
                            parts={parts}
                            canManage={canManage}
                        />
                    </FormCard>
                )}
            </Form>
        </>
    );
}
