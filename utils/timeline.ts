import { ZoomLevel } from '../types';

export const PIXELS_PER_YEAR: Record<ZoomLevel, number> = {
  'full': 30,
  'decade': 60,
  'five-year': 120,
};

export const ageToX = (age: number, startAge: number, zoomLevel: ZoomLevel): number => {
  return (age - startAge) * PIXELS_PER_YEAR[zoomLevel] + 40;
};

export const xToAge = (x: number, startAge: number, zoomLevel: ZoomLevel): number => {
  return Math.round((x - 40) / PIXELS_PER_YEAR[zoomLevel]) + startAge;
};

export const getVisibleRange = (
  scrollLeft: number,
  containerWidth: number,
  startAge: number,
  zoomLevel: ZoomLevel
): { startAge: number; endAge: number } => {
  const pxPerYear = PIXELS_PER_YEAR[zoomLevel];
  return {
    startAge: Math.floor(scrollLeft / pxPerYear) + startAge,
    endAge: Math.ceil((scrollLeft + containerWidth) / pxPerYear) + startAge,
  };
};
