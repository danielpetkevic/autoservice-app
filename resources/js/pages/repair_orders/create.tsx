import FormCard from '@/components/forms/form-card';
import CreateRepairOrderInputs, {
    CreateRepairOrderInputsProps,
} from '@/components/service-associated/form-inputs/repair-order/create-inputs';
import { index, store } from '@/routes/repair_orders';
import { Form, Head } from '@inertiajs/react';
import { Engine } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type Props = Omit<CreateRepairOrderInputsProps, 'errors'>;

export default function RepairOrderCreate({ appointments, mechanics }: Props) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('forms.create_repair_order')} />

            <Form {...store.form()}>
                {({ processing, errors }) => (
                    <FormCard
                        title={t('forms.create_repair_order')}
                        description={t('forms.create_repair_order_description')}
                        icon={<Engine className="size-6" />}
                        backUrl={index.url()}
                        backLabel={t('forms.back_to_repair_orders')}
                        submitLabel={t('forms.create_repair_order')}
                        processing={processing}
                    >
                        <CreateRepairOrderInputs
                            appointments={appointments}
                            mechanics={mechanics}
                            errors={errors}
                        />
                    </FormCard>
                )}
            </Form>
        </>
    );
}
