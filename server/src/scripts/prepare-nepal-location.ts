import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const PROVINCES_URL =
  'https://raw.githubusercontent.com/ritushishir/nepali-canonical/main/name-of-places/provinces.json';

const MUNICIPALITIES_URL =
  'https://raw.githubusercontent.com/ritushishir/nepali-canonical/main/name-of-places/municipalities.json';

const OUTPUT_PATH = resolve(process.cwd(), 'src/constant/seed-data/nepal-location.seed.json');

const EXPECTED = {
  provinces: 7,
  districts: 77,
  municipalities: 753,
  wards: 6743,
} as const;

type SourceMunicipality = {
  municipality_name_english: string;
  municipality_name_nepali: string;
  type: string;
  type_nepali: string;
  ward_count: number;
};

type SourceDistrict = {
  district_name_english: string;
  district_name_nepali: string;
  municipalities: SourceMunicipality[];
};

type SourceProvince = {
  province_name_english: string;
  province_name_nepali: string;
  districts: SourceDistrict[];
};

type SourceMunicipalities = Record<string, SourceProvince>;

type SeedData = {
  metadata: {
    country: string;
    sourceName: string;
    sourceUrl: string;
    license: string;
    retrievedAt: string;
    counts: {
      provinces: number;
      districts: number;
      municipalities: number;
      wards: number;
    };
  };
  provinces: Array<{
    nameEn: string;
    nameNe: string;
    slug: string;
  }>;
  districts: Array<{
    provinceNameEn: string;
    nameEn: string;
    nameNe: string;
    slug: string;
  }>;
  municipalities: Array<{
    districtNameEn: string;
    provinceNameEn: string;
    nameEn: string;
    nameNe: string;
    type: string;
    typeNe: string;
    wardCount: number;
    slug: string;
  }>;
  wards: Array<{
    municipalityNameEn: string;
    districtNameEn: string;
    provinceNameEn: string;
    wardNumber: number;
    wardNumberNe: string;
  }>;
};

const toSlug = (value: string): string =>
  value
    .normalize('NFKD')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const toNepaliDigits = (value: number): string => {
  const digits = '०१२३४५६७८९';

  return String(value).replace(/[0-9]/g, (digit) => digits[Number(digit)]);
};

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'user-agent': 'gym-saas-nepal-location-seeder/1.0',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to download ${url}: HTTP ${response.status}`);
  }

  return (await response.json()) as T;
}

function assertUnique(values: string[], label: string): void {
  const seen = new Set<string>();

  for (const value of values) {
    if (seen.has(value)) {
      throw new Error(`Duplicate ${label}: ${value}`);
    }

    seen.add(value);
  }
}

async function main(): Promise<void> {
  console.log('Downloading Nepal administrative reference data...');

  const [provinceSource, municipalitySource] = await Promise.all([
    fetchJson<{
      names_with_number_of_districts: Array<{
        name_in_english: string;
        name_in_nepali: string;
        number_of_districts: number;
      }>;
    }>(PROVINCES_URL),

    fetchJson<SourceMunicipalities>(MUNICIPALITIES_URL),
  ]);

  const provinces: SeedData['provinces'] = [];
  const districts: SeedData['districts'] = [];
  const municipalities: SeedData['municipalities'] = [];
  const wards: SeedData['wards'] = [];

  for (const provinceMeta of provinceSource.names_with_number_of_districts) {
    const province = municipalitySource[provinceMeta.name_in_english];

    if (!province) {
      throw new Error(`Province missing from municipality source: ${provinceMeta.name_in_english}`);
    }

    provinces.push({
      nameEn: province.province_name_english,
      nameNe: province.province_name_nepali,
      slug: toSlug(province.province_name_english),
    });

    if (province.districts.length !== provinceMeta.number_of_districts) {
      throw new Error(`District count mismatch for ${province.province_name_english}`);
    }

    for (const district of province.districts) {
      districts.push({
        provinceNameEn: province.province_name_english,
        nameEn: district.district_name_english,
        nameNe: district.district_name_nepali,
        slug: toSlug(district.district_name_english),
      });

      for (const municipality of district.municipalities) {
        if (!Number.isInteger(municipality.ward_count) || municipality.ward_count < 1) {
          throw new Error(`Invalid ward count for ${municipality.municipality_name_english}`);
        }

        if (!municipality.type?.trim()) {
          throw new Error(
            `Missing municipality type for ${municipality.municipality_name_english}`,
          );
        }

        municipalities.push({
          provinceNameEn: province.province_name_english,
          districtNameEn: district.district_name_english,
          nameEn: municipality.municipality_name_english,
          nameNe: municipality.municipality_name_nepali,
          type: municipality.type,
          typeNe: municipality.type_nepali,
          wardCount: municipality.ward_count,
          slug: toSlug(municipality.municipality_name_english),
        });

        for (let wardNumber = 1; wardNumber <= municipality.ward_count; wardNumber++) {
          wards.push({
            provinceNameEn: province.province_name_english,
            districtNameEn: district.district_name_english,
            municipalityNameEn: municipality.municipality_name_english,
            wardNumber,
            wardNumberNe: toNepaliDigits(wardNumber),
          });
        }
      }
    }
  }

  const actual = {
    provinces: provinces.length,
    districts: districts.length,
    municipalities: municipalities.length,
    wards: wards.length,
  };

  for (const [key, expected] of Object.entries(EXPECTED)) {
    const actualCount = actual[key as keyof typeof actual];

    if (actualCount !== expected) {
      throw new Error(`Validation failed: ${key} expected ${expected}, got ${actualCount}`);
    }
  }

  assertUnique(
    provinces.map((item) => item.slug),
    'province slug',
  );

  assertUnique(
    districts.map((item) => `${item.provinceNameEn}:${item.slug}`),
    'district slug within province',
  );

  assertUnique(
    municipalities.map((item) => `${item.districtNameEn}:${item.slug}`),
    'municipality slug within district',
  );

  const output: SeedData = {
    metadata: {
      country: 'Nepal',
      sourceName: 'ritushishir/nepali-canonical',
      sourceUrl: 'https://github.com/ritushishir/nepali-canonical',
      license: 'CC BY 4.0',
      retrievedAt: new Date().toISOString(),
      counts: actual,
    },
    provinces,
    districts,
    municipalities,
    wards,
  };

  await mkdir(dirname(OUTPUT_PATH), { recursive: true });

  await writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2), 'utf8');

  console.log('Dataset prepared and validated successfully.');
  console.table(actual);
  console.log(`Snapshot written to: ${OUTPUT_PATH}`);
}

main().catch((error) => {
  console.error('Nepal location dataset preparation failed:', error);
  process.exitCode = 1;
});
