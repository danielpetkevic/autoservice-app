import FormField from '@/components/forms/form-field';
import { Input } from '@/components/ui/input';
import { Vehicle } from '@/types';
import { useTranslation } from 'react-i18next';

interface VehicleFormInputsProps {
    vehicle?: Vehicle;
    errors: {
        brand?: string;
        model?: string;
        year?: string;
        license_plate?: string;
        vin?: string;
        mileage?: string;
        [key: string]: string | undefined;
    };
}

export default function VehicleFormInputs({
    vehicle,
    errors,
}: VehicleFormInputsProps) {
    const { t } = useTranslation();
    return (
        <>
            {/* // Brand, Model, and License Plate Inputs */}
            <div className="grid w-full grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,2fr)]">
                <FormField
                    name="brand"
                    label={t('fields.brand')}
                    error={errors.brand}
                    required
                >
                    <Input
                        id="brand"
                        name="brand"
                        type="text"
                        placeholder={t('placeholders.vehicle_brand')}
                        required
                        autoFocus
                        maxLength={255}
                        defaultValue={vehicle?.brand ?? ''}
                        aria-invalid={errors.brand ? 'true' : 'false'}
                    />
                </FormField>
                <FormField
                    name="model"
                    label={t('fields.model')}
                    error={errors.model}
                    required
                >
                    <Input
                        id="model"
                        name="model"
                        type="text"
                        placeholder={t('placeholders.vehicle_model')}
                        required
                        autoFocus
                        maxLength={255}
                        defaultValue={vehicle?.model ?? ''}
                        aria-invalid={errors.model ? 'true' : 'false'}
                    />
                </FormField>
                <FormField
                    name="license_plate"
                    label={t('fields.license_plate')}
                    error={errors.license_plate}
                    required
                >
                    <Input
                        id="license_plate"
                        name="license_plate"
                        type="text"
                        placeholder={t('placeholders.license_plate')}
                        maxLength={255}
                        className="uppercase"
                        defaultValue={vehicle?.license_plate ?? ''}
                        aria-invalid={errors.license_plate ? 'true' : 'false'}
                    />
                </FormField>
            </div>
            {/* // Year, Mileage, and VIN Inputs */}
            <div className="grid w-full grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,3fr)]">
                <FormField
                    name="year"
                    label={t('fields.year')}
                    error={errors.year}
                    required
                >
                    <Input
                        id="year"
                        name="year"
                        type="number"
                        placeholder={t('placeholders.vehicle_year')}
                        required
                        autoFocus
                        maxLength={255}
                        defaultValue={vehicle?.year ?? ''}
                        aria-invalid={errors.year ? 'true' : 'false'}
                    />
                </FormField>
                <FormField
                    name="mileage"
                    label={t('fields.mileage')}
                    error={errors.mileage}
                    required
                >
                    <Input
                        id="mileage"
                        name="mileage"
                        type="number"
                        min={0}
                        step={1}
                        placeholder={t('placeholders.mileage')}
                        defaultValue={vehicle?.mileage ?? ''}
                        aria-invalid={errors.mileage ? 'true' : 'false'}
                    />
                </FormField>
                <FormField
                    name="vin"
                    label={t('fields.vin')}
                    error={errors.vin}
                    required
                >
                    <Input
                        id="vin"
                        name="vin"
                        type="text"
                        placeholder={t('placeholders.vin')}
                        minLength={17}
                        maxLength={17}
                        className="font-mono uppercase"
                        defaultValue={vehicle?.vin ?? ''}
                        aria-invalid={errors.vin ? 'true' : 'false'}
                    />
                </FormField>
            </div>
        </>
    );
}
