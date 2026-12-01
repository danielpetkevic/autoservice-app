import { index, update } from '@/routes/vehicles';
import { Form, Head } from '@inertiajs/react';
import { CarFront } from 'lucide-react';
import type { Vehicle } from '@/types';
import { useTranslation } from 'react-i18next';
import FormCard from '@/components/forms/form-card';
import VehicleFormInputs from '@/components/service-associated/form-inputs/vehicle-form-inputs';

interface Props {
    vehicle: Vehicle;
}

export default function VehicleEdit({ vehicle }: Props) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('vehicle.edit_title')} />

            <Form {...update.form(vehicle.id)}>
                {({ processing, errors }) => (
                    <FormCard
                        title={t('vehicle.edit_title')}
                        description={t('vehicle.edit_description')}
                        icon={<CarFront className="size-6" />}
                        backUrl={index.url()}
                        backLabel={t('forms.back_to_vehicles')}
                        submitLabel={t('forms.edit_vehicle_button')}
                        processing={processing}
                    >
                        <VehicleFormInputs vehicle={vehicle} errors={errors} />
                    </FormCard>
                )}
            </Form>
        </>
    );
}
