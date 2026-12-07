import DateTimePicker from '@/components/forms/date-time-picker';
import FormField from '@/components/forms/form-field';
import RepairServicesSelector from '@/components/forms/repair-service-selector';
import QuantityInput from '@/components/service-associated/quantity-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { RepairOrder, Vehicle, Service, Part, RepairPart } from '@/types';
import { repairOrderStatuses } from '@/types/repair-order';
import { Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Fragment, useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface EditRepairOrderInputsProps {
    repairOrder: RepairOrder;
    appointments: (Pick<RepairOrder['appointment'], 'id' | 'appointment_at'> & {
        vehicle: Pick<Vehicle, 'brand' | 'model' | 'license_plate'>;
    })[];
    mechanics: NonNullable<RepairOrder['mechanic']>[];
    services: Service[];
    parts: Pick<Part, 'id' | 'name' | 'stock_quantity'>[];
    canManage: boolean;
    errors: Record<string, string | undefined>;
}

type SelectedPart = Pick<RepairPart['pivot'], 'part_id' | 'quantity'>;

export default function EditRepairOrderInputs({
    repairOrder,
    appointments,
    mechanics,
    services,
    parts,
    canManage,
    errors,
}: EditRepairOrderInputsProps) {
    const { t, i18n } = useTranslation();

    const appointmentDate = new Intl.DateTimeFormat(i18n.language, {
        dateStyle: 'short',
        timeStyle: 'short',
    });

    const [appointmentId, setAppointmentId] = useState(
        String(repairOrder.appointment.id),
    );

    const [mechanicId, setMechanicId] = useState(
        repairOrder.mechanic ? String(repairOrder.mechanic.id) : '',
    );

    const [status, setStatus] = useState(repairOrder.status);

    const [selectedServices, setSelectedServices] = useState<number[]>(
        repairOrder.services.map((service) => service.id),
    );

    const [selectedParts, setSelectedParts] = useState<SelectedPart[]>(
        repairOrder.parts.map((part) => ({
            part_id: part.id,
            quantity: part.pivot.quantity,
        })),
    );

    const [showParts, setShowParts] = useState(false);

    const [searchParts, setSearchParts] = useState('');

    const togglePart = (partId: number, checked: boolean) => {
        setSelectedParts((previous) =>
            checked
                ? previous.some((part) => part.part_id === partId)
                    ? previous
                    : [...previous, { part_id: partId, quantity: 1 }]
                : previous.filter((part) => part.part_id !== partId),
        );
    };

    const updatePartQuantity = (partId: number, quantity: number) => {
        setSelectedParts((previous) =>
            previous.map((part) =>
                part.part_id === partId ? { ...part, quantity } : part,
            ),
        );
    };

    const filteredParts = parts.filter((part) =>
        part.name.toLowerCase().includes(searchParts.toLowerCase()),
    );

    return (
        <>
            {/* // Appointment and Mechanic */}
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <FormField
                    name="appointment_id"
                    label={t('repair_order.appointment')}
                    error={errors.appointment_id}
                    required
                >
                    <Select
                        name="appointment_id"
                        value={appointmentId}
                        onValueChange={setAppointmentId}
                    >
                        <SelectTrigger
                            id="appointment_id"
                            className="w-full"
                            aria-invalid={!!errors.appointment_id}
                        >
                            <SelectValue
                                placeholder={t(
                                    appointments.length
                                        ? 'placeholders.select_appointment'
                                        : 'repair_order.no_available_appointments',
                                )}
                            />
                        </SelectTrigger>
                        <SelectContent>
                            {appointments.map(
                                ({ id, appointment_at, vehicle }) => (
                                    <SelectItem key={id} value={String(id)}>
                                        #{id} · {vehicle.brand} {vehicle.model}{' '}
                                        ({vehicle.license_plate}) ·{' '}
                                        {appointmentDate.format(
                                            new Date(appointment_at),
                                        )}
                                    </SelectItem>
                                ),
                            )}
                        </SelectContent>
                    </Select>
                </FormField>
                <FormField
                    name="mechanic_id"
                    label={t('repair_order.mechanic')}
                    error={errors.mechanic_id}
                    required
                >
                    <Select
                        name="mechanic_id"
                        value={mechanicId}
                        onValueChange={setMechanicId}
                    >
                        <SelectTrigger
                            id="mechanic_id"
                            className="w-full"
                            aria-invalid={!!errors.mechanic_id}
                        >
                            <SelectValue
                                placeholder={t(
                                    mechanics.length
                                        ? 'placeholders.select_mechanic'
                                        : 'repair_order.no_available_mechanics',
                                )}
                            />
                        </SelectTrigger>
                        <SelectContent>
                            {mechanics.map(({ id, name }) => (
                                <SelectItem key={id} value={String(id)}>
                                    {name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </FormField>
            </div>
            {/* // Diagnosis and Status */}
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <FormField
                    name="diagnosis"
                    label={t('repair_order.diagnosis')}
                    error={errors.diagnosis}
                >
                    <Input
                        id="diagnosis"
                        name="diagnosis"
                        maxLength={255}
                        defaultValue={repairOrder.diagnosis ?? ''}
                        aria-invalid={!!errors.diagnosis}
                    />
                </FormField>
                {canManage ? (
                    <FormField
                        name="status"
                        label={t('fields.status')}
                        error={errors.status}
                        required
                    >
                        <Select
                            name="status"
                            value={status}
                            onValueChange={(value) => {
                                const nextStatus = repairOrderStatuses.find(
                                    (option) => option === value,
                                );
                                if (nextStatus !== undefined) {
                                    setStatus(nextStatus);
                                }
                            }}
                        >
                            <SelectTrigger
                                id="status"
                                className="w-full"
                                aria-invalid={!!errors.status}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {repairOrderStatuses.map(
                                    (value) =>
                                        value !== 'completed' && (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {t(`repair_order.${value}`)}
                                            </SelectItem>
                                        ),
                                )}
                            </SelectContent>
                        </Select>
                    </FormField>
                ) : (
                    <input
                        type="hidden"
                        name="status"
                        value="waiting_payment"
                    />
                )}
            </div>
            {/* // Repair Notes */}
            <FormField
                name="repair_notes"
                label={t('repair_order.repair_notes')}
                error={errors.repair_notes}
            >
                <Textarea
                    id="repair_notes"
                    name="repair_notes"
                    rows={4}
                    defaultValue={repairOrder.repair_notes ?? ''}
                    aria-invalid={!!errors.repair_notes}
                />
            </FormField>
            {/* // Repair Services and Parts */}
            <RepairServicesSelector
                services={services}
                requestedServices={repairOrder.appointment.services}
                selectedServices={selectedServices}
                onChange={setSelectedServices}
                error={errors.services}
            />
            <FormField
                name="parts"
                label={t('navigation.parts')}
                error={errors.parts}
                description={t('fields.select_repair_parts_help')}
            >
                <div className="space-y-3 rounded-xl border p-4">
                    {!showParts && (
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={() =>
                                setShowParts((previous) => !previous)
                            }
                        >
                            {t('fields.show_parts')}
                        </Button>
                    )}
                    {showParts && (
                        <div className="relative">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                            <Input
                                type="text"
                                value={searchParts}
                                onChange={(event) =>
                                    setSearchParts(event.target.value)
                                }
                                placeholder={t('placeholders.search_parts')}
                                className="pr-10 pl-9"
                            />

                            {searchParts && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-xs"
                                    className="absolute top-1/2 right-2 -translate-y-1/2"
                                    onClick={() => setSearchParts('')}
                                    aria-label={t('fields.clear_search')}
                                >
                                    <X className="size-4" />
                                </Button>
                            )}
                        </div>
                    )}
                    <AnimatePresence initial={false}>
                        {showParts &&
                            filteredParts.map((part) => {
                                const selectedPart = selectedParts.find(
                                    (selected) => selected.part_id === part.id,
                                );

                                const isSelected = selectedPart !== undefined;
                                const stockQuantity = part.stock_quantity ?? 0;
                                const usedQuantity =
                                    selectedPart?.quantity ?? 0;

                                const originalQuantity =
                                    repairOrder.parts.find(
                                        (usedPart) => usedPart.id === part.id,
                                    )?.pivot.quantity ?? 0;

                                const maxQuantity = Math.max(
                                    1,
                                    stockQuantity + originalQuantity,
                                );

                                return (
                                    <motion.div
                                        key={part.id}
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{
                                            height: 'auto',
                                            opacity: 1,
                                        }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{
                                            duration: 0.3,
                                            ease: 'easeInOut',
                                        }}
                                        className="flex flex-wrap items-center justify-between gap-3"
                                    >
                                        <label
                                            htmlFor={`part-${part.id}`}
                                            className="flex cursor-pointer items-center gap-3"
                                        >
                                            <Checkbox
                                                id={`part-${part.id}`}
                                                checked={isSelected}
                                                disabled={
                                                    !isSelected &&
                                                    stockQuantity <= 0
                                                }
                                                onCheckedChange={(checked) =>
                                                    togglePart(
                                                        part.id,
                                                        checked === true,
                                                    )
                                                }
                                            />

                                            <span className="text-sm">
                                                {part.name}
                                            </span>
                                        </label>

                                        <div className="flex items-center gap-3">
                                            <AnimatePresence initial={false}>
                                                {selectedPart && (
                                                    <motion.div
                                                        key={`quantity-${part.id}`}
                                                        initial={{
                                                            opacity: 0,
                                                            width: 0,
                                                            scale: 0.9,
                                                            x: 12,
                                                        }}
                                                        animate={{
                                                            opacity: 1,
                                                            width: 'auto',
                                                            scale: 1,
                                                            x: 0,
                                                        }}
                                                        exit={{
                                                            opacity: 0,
                                                            width: 0,
                                                            scale: 0.9,
                                                            x: 12,
                                                        }}
                                                        transition={{
                                                            duration: 0.25,
                                                            ease: [
                                                                0.22, 1, 0.36,
                                                                1,
                                                            ],
                                                        }}
                                                        className="shrink-0 overflow-hidden"
                                                    >
                                                        <QuantityInput
                                                            value={usedQuantity}
                                                            min={1}
                                                            max={maxQuantity}
                                                            label={part.name}
                                                            onChange={(
                                                                quantity,
                                                            ) =>
                                                                updatePartQuantity(
                                                                    part.id,
                                                                    quantity,
                                                                )
                                                            }
                                                        />
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>

                                            <span className="text-xs text-muted-foreground">
                                                {t('fields.stock_quantity')}:{' '}
                                                {stockQuantity - usedQuantity}
                                            </span>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        {showParts && filteredParts.length === 0 && (
                            <motion.p
                                key="no-parts"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="py-4 text-center text-sm text-muted-foreground"
                            >
                                {t('listings.no_parts_found')}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </div>

                {selectedParts.map((part, index) => (
                    <Fragment key={part.part_id}>
                        <input
                            type="hidden"
                            name={`parts[${index}][part_id]`}
                            value={part.part_id}
                        />

                        <input
                            type="hidden"
                            name={`parts[${index}][quantity]`}
                            value={part.quantity}
                        />
                    </Fragment>
                ))}
            </FormField>
            {/* // Start and Completion Dates */}
            <FormField
                name="start_date"
                label={t('repair_order.start_date')}
                error={errors.start_date}
                required
            >
                <DateTimePicker
                    name="start_date"
                    defaultValue={repairOrder.start_date ?? ''}
                />
            </FormField>
            <FormField
                name="completion_date"
                label={t('fields.completion_date')}
                error={errors.completion_date}
                required
            >
                <DateTimePicker
                    name="completion_date"
                    defaultValue={repairOrder.completion_date ?? ''}
                />
            </FormField>
        </>
    );
}
