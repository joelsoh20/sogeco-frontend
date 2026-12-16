import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Building2 } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Spinner } from '@/components/ui/Spinner';
import { adminApi, quartierApi } from '@/api/endpoints';
import { errorMessage } from '@/api/client';
import { toast } from '@/store/toastStore';
import { COMPANY_CITY_NAMES } from '@/lib/companyCities';
import { PlaceSearchField } from '@/components/missions/PlaceSearchField';
import type { CreateAgencyRequest, PlaceSuggestion } from '@/types/api';

const NEW_QUARTIER_VALUE = '__new__';

const SITE_TYPES: CreateAgencyRequest['siteType'][] = ['SIEGE', 'AGENCE', 'DEPOT'];

interface FormValues {
  cityId: string;
  quartierId: string;
  newQuartierName: string;
  newQuartierCoordinates: string;
  siteType: CreateAgencyRequest['siteType'] | '';
  address: string;
  phone: string;
  coordinates: string;
}

interface CreateAgencyDrawerProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Creation d'un site (siege, agence ou depot). Ville ET quartier sont
 * obligatoires — c'est la localisation la plus fine disponible qui
 * permet d'affiner le calcul des distances de mission a partir de ce
 * site (voir MissionService.resolveCoordinates, source SITE_COORDINATES).
 */
export function CreateAgencyDrawer({ open, onClose }: CreateAgencyDrawerProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  // Saisie manuelle du quartier, pour un lieu que la recherche ne trouve pas.
  const [manual, setManual] = useState(false);

  const allCities = useQuery({ queryKey: ['admin', 'cities'], queryFn: adminApi.cities, enabled: open });
  // Un site n'existe qu'a Douala, Yaoundé ou Bafoussam : le choix est limite a ces villes.
  const cities = { data: allCities.data?.filter((c) => COMPANY_CITY_NAMES.includes(c.name)) };

  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormValues>();

  useEffect(() => {
    if (open) {
      reset();
      setError(null);
      setManual(false);
    }
  }, [open, reset]);

  const cityId = watch('cityId');
  const quartierId = watch('quartierId');
  const isNewQuartier = quartierId === NEW_QUARTIER_VALUE;

  const quartiers = useQuery({
    queryKey: ['quartiers', cityId],
    queryFn: () => quartierApi.active(Number(cityId)),
    enabled: Boolean(cityId),
  });

  const selectedCity = cities.data?.find((c) => String(c.id) === cityId);
  const newQuartierName = watch('newQuartierName');
  // Ce qu'affiche la barre de recherche une fois le lieu choisi.
  const placeLabel = isNewQuartier
    ? newQuartierName
    : quartiers.data?.find((q) => String(q.id) === quartierId)?.name;

  const clearPlace = () => {
    setValue('quartierId', '');
    setValue('newQuartierName', '');
    setValue('newQuartierCoordinates', '');
    setValue('coordinates', '');
  };

  /** Lieu choisi dans la recherche : quartier deja connu, sinon cree a l'enregistrement avec ses coordonnees. */
  const pickPlace = async (place: PlaceSuggestion) => {
    const known = (await quartierApi.active(Number(cityId)))
      .find((q) => q.name.trim().toLowerCase() === place.placeName.trim().toLowerCase());
    const coordinates = `${place.latitude}, ${place.longitude}`;
    setValue('quartierId', known ? String(known.id) : NEW_QUARTIER_VALUE, { shouldValidate: true });
    setValue('newQuartierName', known ? '' : place.placeName);
    setValue('newQuartierCoordinates', known ? '' : coordinates);
    // Le site est a l'endroit precis choisi : sert au calcul des distances de mission.
    setValue('coordinates', coordinates);
  };

  const create = useMutation({
    mutationFn: async (values: FormValues) => {
      let resolvedQuartierId: number;

      if (values.quartierId === NEW_QUARTIER_VALUE) {
        const quartier = await quartierApi.create({
          name: values.newQuartierName,
          cityId: Number(values.cityId),
          coordinates: values.newQuartierCoordinates || undefined,
        });
        resolvedQuartierId = quartier.id;
      } else {
        resolvedQuartierId = Number(values.quartierId);
      }

      return adminApi.createAgency({
        cityId: Number(values.cityId),
        quartierId: resolvedQuartierId,
        siteType: values.siteType as CreateAgencyRequest['siteType'],
        address: values.address || undefined,
        phone: values.phone || undefined,
        coordinates: values.coordinates || undefined,
      });
    },
    onSuccess: (agency) => {
      toast.success(t('agencyForm.createSuccess', { name: agency.name }));
      queryClient.invalidateQueries({ queryKey: ['admin', 'agencies'] });
      queryClient.invalidateQueries({ queryKey: ['quartiers'] });
      reset();
      onClose();
    },
    onError: (e) => setError(errorMessage(e)),
  });

  const onSubmit = (values: FormValues) => {
    setError(null);
    create.mutate(values);
  };

  const handleClose = () => {
    setError(null);
    reset();
    onClose();
  };

  return (
    <Drawer open={open} onClose={handleClose} title={t('agencyForm.title')} subtitle={t('agencyForm.subtitle')}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label">{t('missionAutomationForm.city')}</label>
            <select
              className="input"
              {...register('cityId', {
                required: t('common.requiredField'),
                onChange: () => { clearPlace(); if (manual) setValue('quartierId', NEW_QUARTIER_VALUE); },
              })}
            >
              <option value="">{t('common.selectPlaceholder')}</option>
              {cities.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {errors.cityId && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.cityId.message}</p>}
          </div>
          <div>
            <label className="label">{t('agencyForm.siteType')}</label>
            <select className="input" {...register('siteType', { required: t('common.requiredField') })}>
              <option value="">{t('common.selectPlaceholder')}</option>
              {SITE_TYPES.map((value) => (
                <option key={value} value={value}>{t(`status.siteType.${value}`)}</option>
              ))}
            </select>
            {errors.siteType && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.siteType.message}</p>}
          </div>
        </div>

        <div>
          {manual ? (
            <div className="grid grid-cols-1 gap-3 rounded-lg border border-surface-border p-3 dark:border-slate-700 sm:grid-cols-2">
              <div>
                <label className="label">{t('agencyForm.quartierName')}</label>
                <input className="input" placeholder="Bonapriso" {...register('newQuartierName', { required: t('common.requiredField') })} />
                {errors.newQuartierName && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.newQuartierName.message}</p>}
              </div>
              <div>
                <label className="label">{t('agencyForm.coordinatesOptional')}</label>
                <input className="input" placeholder="4.0289, 9.7000" {...register('newQuartierCoordinates')} />
              </div>
            </div>
          ) : (
            <>
              <PlaceSearchField
                label={t('agencyForm.quartier')}
                placeholder={t('agencyForm.searchQuartier')}
                scope={selectedCity ? { city: selectedCity.name, region: selectedCity.region, lat: selectedCity.latitude, lng: selectedCity.longitude } : undefined}
                disabledHint={selectedCity ? undefined : t('missionAutomationForm.chooseCityFirst')}
                value={placeLabel}
                onSelect={pickPlace}
                onClear={clearPlace}
                error={errors.quartierId?.message}
              />
              <input type="hidden" {...register('quartierId', { required: t('agencyForm.quartierRequired') })} />
            </>
          )}
          {cityId && (
            <button type="button" className="mt-1.5 text-xs text-accent hover:underline"
              onClick={() => {
                clearPlace();
                if (!manual) setValue('quartierId', NEW_QUARTIER_VALUE);
                setManual(!manual);
              }}>
              {manual ? t('agencyForm.backToSearch') : t('agencyForm.placeNotFound')}
            </button>
          )}
        </div>

        <div>
          <label className="label">{t('clientForm.addressOptional')}</label>
          <input className="input" {...register('address')} />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label">{t('driverForm.phoneOptional')}</label>
            <input className="input" {...register('phone')} />
          </div>
          <div>
            <label className="label">{t('agencyForm.siteCoordinatesOptional')}</label>
            <input className="input" placeholder="4.0511, 9.7679" {...register('coordinates')} />
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </div>
        )}

        <button type="submit" disabled={isSubmitting || create.isPending} className="btn-primary w-full">
          {(isSubmitting || create.isPending) && <Spinner className="text-white" />}
          <Building2 size={16} />
          {t('agencyForm.createSubmit')}
        </button>
      </form>
    </Drawer>
  );
}
