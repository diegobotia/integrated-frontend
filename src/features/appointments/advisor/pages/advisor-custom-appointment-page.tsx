import { useState } from 'react'
import { CustomAppointmentActions } from '@/features/appointments/advisor/components/custom-appointment-actions'
import { CustomAppointmentAvailability } from '@/features/appointments/advisor/components/custom-appointment-availability'
import { CustomAppointmentForm } from '@/features/appointments/advisor/components/custom-appointment-form'
import { CustomAppointmentSummary } from '@/features/appointments/advisor/components/custom-appointment-summary'
import { TherapyAppointmentAvailability } from '@/features/appointments/advisor/components/therapy-appointment-availability'
import { TherapyAppointmentForm } from '@/features/appointments/advisor/components/therapy-appointment-form'
import { TherapyAppointmentSummary } from '@/features/appointments/advisor/components/therapy-appointment-summary'
import type {
  CustomAppointmentAvailabilitySelection,
  CustomAppointmentContext,
} from '@/features/appointments/types/custom-appointment'
import type {
  TherapyAppointmentAvailabilityContext,
  TherapyAppointmentFormContext,
} from '@/features/appointments/types/therapy-appointment'

type CustomAppointmentStep =
  | 'actions'
  | 'form'
  | 'availability'
  | 'summary'
  | 'therapyForm'
  | 'therapyAvailability'
  | 'therapySummary'

const EMPTY_CONTEXT: CustomAppointmentContext = {
  patientId: '',
  searchData: {
    documentType: '',
    documentNumber: '',
  },
  patientData: {
    fullName: '',
    birthDate: '',
    gender: '',
    maritalStatus: '',
    occupation: '',
    address: '',
    phone: '',
    bloodType: '',
    educationLevel: '',
    socialLevel: '',
    nationality: '',
  },
  patientFullName: '',
  specialty: '',
  venue: '',
}

const EMPTY_SELECTION: CustomAppointmentAvailabilitySelection = {
  doctorId: '',
  doctorName: '',
  scheduleId: '',
  date: '',
  time: '',
}

const EMPTY_THERAPY_FORM_CONTEXT: TherapyAppointmentFormContext = {
  patientId: '',
  searchData: {
    documentType: '',
    documentNumber: '',
  },
  patientData: {
    fullName: '',
    birthDate: '',
    gender: '',
    maritalStatus: '',
    occupation: '',
    bloodType: '',
    educationLevel: '',
    socialLevel: '',
    nationality: '',
    phone: '',
    address: '',
  },
  therapyType: '',
  venue: '',
}

const EMPTY_THERAPY_AVAILABILITY_CONTEXT: TherapyAppointmentAvailabilityContext = {
  professionalId: '',
  professionalName: '',
  requestedSessions: 0,
  sessions: [],
}

export function AdvisorCustomAppointmentPage() {
  const [step, setStep] = useState<CustomAppointmentStep>('actions')
  const [context, setContext] = useState<CustomAppointmentContext>(EMPTY_CONTEXT)
  const [selection, setSelection] =
    useState<CustomAppointmentAvailabilitySelection>(EMPTY_SELECTION)
  const [therapyFormContext, setTherapyFormContext] =
    useState<TherapyAppointmentFormContext>(EMPTY_THERAPY_FORM_CONTEXT)
  const [therapyAvailabilityContext, setTherapyAvailabilityContext] =
    useState<TherapyAppointmentAvailabilityContext>(
      EMPTY_THERAPY_AVAILABILITY_CONTEXT,
    )

  if (step === 'actions') {
    return (
      <CustomAppointmentActions
        onScheduleAppointment={() => setStep('form')}
        onScheduleTherapy={() => setStep('therapyForm')}
      />
    )
  }

  if (step === 'form') {
    return (
      <CustomAppointmentForm
        onBack={() => setStep('actions')}
        onContinue={(nextContext) => {
          setContext(nextContext)
          setStep('availability')
        }}
      />
    )
  }

  if (step === 'availability') {
    return (
      <CustomAppointmentAvailability
        context={context}
        onBack={() => setStep('form')}
        onConfirm={(nextSelection) => {
          setSelection(nextSelection)
          setStep('summary')
        }}
      />
    )
  }

  if (step === 'therapyForm') {
    return (
      <TherapyAppointmentForm
        onBack={() => setStep('actions')}
        onContinue={(nextContext) => {
          setTherapyFormContext(nextContext)
          setStep('therapyAvailability')
        }}
      />
    )
  }

  if (step === 'therapyAvailability') {
    return (
      <TherapyAppointmentAvailability
        formContext={therapyFormContext}
        onBack={() => setStep('therapyForm')}
        onContinue={(nextContext) => {
          setTherapyAvailabilityContext(nextContext)
          setStep('therapySummary')
        }}
      />
    )
  }

  if (step === 'therapySummary') {
    return (
      <TherapyAppointmentSummary
        formContext={therapyFormContext}
        availabilityContext={therapyAvailabilityContext}
        onBack={() => setStep('therapyAvailability')}
        onFinish={() => {
          setTherapyFormContext(EMPTY_THERAPY_FORM_CONTEXT)
          setTherapyAvailabilityContext(EMPTY_THERAPY_AVAILABILITY_CONTEXT)
          setStep('actions')
        }}
      />
    )
  }

  return (
    <CustomAppointmentSummary
      context={context}
      selection={selection}
      onBack={() => setStep('availability')}
      onFinish={() => {
        setSelection(EMPTY_SELECTION)
        setContext(EMPTY_CONTEXT)
        setStep('actions')
      }}
    />
  )
}
