export type GenderApi = 'Male' | 'Female';
export type GenderUiForm = 'MALE' | 'FEMALE';

export interface SpartanPayload {
  name: string;
  gender: GenderApi;
  phone: string;
}

export interface SpartanDTO extends SpartanPayload {
  id: number;
}

export interface SpartanPartialUpdateDTO {
  name?: string | null;
  gender?: GenderApi | null;
  phone?: string | null;
}

export interface SpartanDTOList {
  spartanList: SpartanDTO[];
}

export interface ResponseWrapper<T = SpartanDTO | SpartanDTOList | null> {
  message: string;
  totalElement: number | null;
  data: T;
}

export interface ValidationExceptionWrapper {
  errorField: string | null;
  rejectedValue: unknown;
  reason: string | null;
}

export interface ExceptionWrapper {
  message: string;
  httpStatus: string;
  localDateTime: string;
  errorCount: number | null;
  validationExceptions: ValidationExceptionWrapper[] | null;
}

export interface SpartanSearchParams {
  nameContains?: string;
  gender?: GenderApi | string;
}
