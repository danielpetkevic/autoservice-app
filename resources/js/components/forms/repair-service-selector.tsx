import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import FormField from '@/components/forms/form-field';
import type { Service } from '@/types/service';
import { AnimatePresence, motion } from 'motion/react';

interface Props {
    services: Service[];
    requestedServices: Service[];
    selectedServices: number[];
    onChange: (ids: number[]) => void;
    error?: string;
}

export default function RepairServicesSelector({
    services,
    requestedServices,
    selectedServices,
    onChange,
    error,
}: Props) {
    const { t } = useTranslation();
    const requestedIds = new Set(
        requestedServices.map((service) => service.id),
    );

    const extraServices = services.filter(
        (service) => !requestedIds.has(service.id),
    );

    const [showExtra, setShowExtra] = useState(
        extraServices.some((service) => selectedServices.includes(service.id)),
    );

    const toggleService = (id: number, checked: boolean) => {
        onChange(
            checked
                ? [...new Set([...selectedServices, id])]
                : selectedServices.filter((serviceId) => serviceId !== id),
        );
    };

    const renderService = (service: Service) => (
        <label
            key={service.id}
            htmlFor={`repair-service-${service.id}`}
            className="flex cursor-pointer items-center gap-3"
        >
            <Checkbox
                id={`repair-service-${service.id}`}
                checked={selectedServices.includes(service.id)}
                onCheckedChange={(checked) =>
                    toggleService(service.id, checked === true)
                }
            />

            <span className="text-sm">{service.name}</span>
        </label>
    );

    return (
        <FormField
            name="services"
            label={t('navigation.services')}
            description={t('fields.repair_select_services_help')}
            error={error}
        >
            <div className="space-y-4 rounded-xl border p-4">
                <div className="space-y-3">
                    <p className="text-sm font-medium">
                        {t('repair_order.requested_services')}
                    </p>

                    {requestedServices.length ? (
                        requestedServices.map(renderService)
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            {t('repair_order.no_requested_services')}
                        </p>
                    )}
                </div>

                <AnimatePresence initial={false}>
                    {showExtra && extraServices.length > 0 && (
                        <motion.div
                            key="extra-services"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{
                                duration: 0.3,
                                ease: 'easeInOut',
                            }}
                            className="overflow-hidden"
                        >
                            <div className="space-y-3 border-t pt-4">
                                <p className="text-sm font-medium">
                                    {t('repair_order.additional_services')}
                                </p>

                                {extraServices.map(renderService)}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {extraServices.length > 0 && (
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => setShowExtra((previous) => !previous)}
                    >
                        <span className="relative flex size-4 items-center justify-center">
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.span
                                    key={showExtra ? 'eye-off' : 'eye'}
                                    initial={{
                                        opacity: 0,
                                        scale: 0.5,
                                        rotate: -45,
                                    }}
                                    animate={{
                                        opacity: 1,
                                        scale: 1,
                                        rotate: 0,
                                    }}
                                    exit={{
                                        opacity: 0,
                                        scale: 0.5,
                                        rotate: 45,
                                    }}
                                    transition={{
                                        duration: 0.2,
                                        ease: 'easeInOut',
                                    }}
                                    className="absolute inset-0 flex items-center justify-center"
                                >
                                    {showExtra ? (
                                        <EyeOff className="size-4" />
                                    ) : (
                                        <Eye className="size-4" />
                                    )}
                                </motion.span>
                            </AnimatePresence>
                        </span>
                        {t(
                            showExtra
                                ? 'repair_order.hide_extra_services'
                                : 'repair_order.add_extra_service',
                        )}
                    </Button>
                )}
            </div>

            {selectedServices.map((id) => (
                <input key={id} type="hidden" name="services[]" value={id} />
            ))}
        </FormField>
    );
}
