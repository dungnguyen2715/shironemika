export interface ProvinceOption {
  name: string;
  wards: string[];
}

export const vietnamLocations: ProvinceOption[] = [
  {
    name: 'TP. Hồ Chí Minh',
    wards: [
      'Phường Bến Nghé',
      'Phường Bến Thành',
      'Phường Đa Kao',
      'Phường Võ Thị Sáu',
      'Phường Thảo Điền',
      'Phường Tân Phong',
      'Phường Linh Trung',
    ],
  },
  {
    name: 'Hà Nội',
    wards: [
      'Phường Tràng Tiền',
      'Phường Hàng Bạc',
      'Phường Điện Biên',
      'Phường Dịch Vọng Hậu',
      'Phường Láng Hạ',
      'Phường Bách Khoa',
      'Phường Mỹ Đình 1',
    ],
  },
  {
    name: 'Đà Nẵng',
    wards: [
      'Phường Hải Châu I',
      'Phường Thạch Thang',
      'Phường An Hải Bắc',
      'Phường Mỹ An',
      'Phường Hòa Minh',
    ],
  },
  {
    name: 'Cần Thơ',
    wards: [
      'Phường Tân An',
      'Phường An Khánh',
      'Phường Xuân Khánh',
      'Phường Hưng Lợi',
    ],
  },
  {
    name: 'Hải Phòng',
    wards: [
      'Phường Minh Khai',
      'Phường Hoàng Văn Thụ',
      'Phường Lạch Tray',
      'Phường Đằng Giang',
    ],
  },
  {
    name: 'Thừa Thiên Huế',
    wards: [
      'Phường Vĩnh Ninh',
      'Phường Phú Hội',
      'Phường Xuân Phú',
      'Phường Thuận Hòa',
    ],
  },
  {
    name: 'Khánh Hòa',
    wards: [
      'Phường Lộc Thọ',
      'Phường Tân Lập',
      'Phường Phước Long',
      'Phường Vĩnh Hải',
    ],
  },
  {
    name: 'Lâm Đồng',
    wards: [
      'Phường 1 (Đà Lạt)',
      'Phường 2 (Đà Lạt)',
      'Phường 8 (Đà Lạt)',
      'Phường B’Lao (Bảo Lộc)',
    ],
  },
];
