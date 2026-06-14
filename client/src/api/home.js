import { apiGet } from './client';

export async function getHomeCarousels() {
  return apiGet('/home/carousels');
}

export async function getHomeBanners() {
  return apiGet('/home/banners');
}

export async function getHomeBrands() {
  return apiGet('/home/brands');
}

export async function getHomeTrends() {
  return apiGet('/home/trends');
}
