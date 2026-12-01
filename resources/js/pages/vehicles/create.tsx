import FormCard from '@/components/forms/form-card';
import VehicleFormInputs from '@/components/service-associated/form-inputs/vehicle-form-inputs';
import { index, store } from '@/routes/vehicles';
import { Form, Head } from '@inertiajs/react';
import { CarFront } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function VehicleCreate() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('vehicle.add_title')} />

            <Form {...store.form()}>
                {({ processing, errors }) => (
                    <FormCard
                        title={t('vehicle.add_title')}
                        description={t('vehicle.add_description')}
                        icon={<CarFront className="size-6" />}
                        backUrl={index.url()}
                        backLabel={t('forms.back_to_vehicles')}
                        submitLabel={t('forms.create_vehicle_button')}
                        processing={processing}
                    >
                        <VehicleFormInputs errors={errors} />
                    </FormCard>
                )}
            </Form>
        </>
    );
}
