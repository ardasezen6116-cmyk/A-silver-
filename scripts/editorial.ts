import sharp from 'sharp'

// The paths clip the source photograph at its native resolution. They never draw jewellery.
// In the 1536 x 1024 studio plate the neck meets the shoulders near (458,292) and (1054,277).
export async function bluePortrait() {
  const silhouette =
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600">
  <path fill="none" stroke="white" stroke-width="14" stroke-linecap="round" d="
    M30 316 C31 349 68 408 116 490 Q187 600 239 689 Q257 722 281 745
    M1141 277 C1161 297 1108 404 1062 477 Q1009 570 948 666 L909 733 L879 751"/>
  <path fill="white" fill-rule="evenodd" d="
    M268 764 A26 26 0 1 1 302 790 L303 822 L310 823 Q302 784 323 793 Q345 800 340 824 L368 829 Q386 789 392 806 Q395 835 376 838 L380 857 L407 877
    A28 28 0 0 1 460 900 L474 905 Q463 866 485 881 Q504 891 496 920 L502 948 Q545 917 530 958 Q523 976 508 980 L521 992 L552 996 Q557 978 574 1001 Q584 980 593 997 L624 994 L642 981 Q615 974 616 938 Q630 928 649 950 L661 916 Q649 882 674 882 Q687 891 676 909 L699 905
    A27 27 0 0 1 750 883 L779 866 Q751 854 759 821 Q769 814 790 843 L817 834 Q806 812 826 800 Q845 801 831 829 L848 821 L852 800 A27 27 0 1 1 864 798 L861 813 Q897 804 896 823 Q887 849 847 840 L837 844 Q873 869 837 871 Q818 871 806 849 L797 855 Q817 879 797 896 Q775 906 765 889 L751 895 Q752 927 721 925 L693 927 Q701 963 658 968 L652 992 Q684 990 677 1016 Q655 1031 627 1011 Q638 1050 600 1027 L590 1037 Q596 1060 587 1066 L590 1078 L585 1083 Q629 1118 626 1162 Q641 1176 622 1182 Q584 1212 555 1185 Q535 1190 546 1167 Q540 1123 573 1082 L568 1071 Q544 1059 558 1037 L550 1021 Q509 1052 520 1011 Q483 1032 471 1013 Q468 989 504 990 L493 966 Q453 965 457 923 L425 916 Q400 914 402 883 L392 877 Q365 908 357 875 L364 850 L361 839 L348 837 Q333 873 307 864 Q298 855 317 840 L304 834 Q269 845 257 820 Q260 803 290 811 L289 792 Q268 787 268 764 Z
    M565 1055 Q567 1035 580 1049 L578 1064 L571 1063 Z M367 879 Q365 859 386 874 L373 881 Z M779 887 L791 876 Q799 893 779 887Z"/>
  </svg>`)
  const cut = await sharp('originals/4.jpeg')
    .composite([{ input: silhouette, blend: 'dest-in' }])
    .png()
    .toBuffer()
  const layer = await sharp(cut).resize(660).linear(1.85, -18).png().toBuffer()
  const shadow = await sharp(layer)
    .ensureAlpha()
    .linear([0, 0, 0, 0.7], [0, 0, 0, 0])
    .blur(3)
    .png()
    .toBuffer()
  return sharp('assets/editorial/mavi-studyo.webp')
    .composite([
      { input: shadow, left: 430, top: 131 },
      { input: layer, left: 430, top: 127 },
    ])
    .webp({ quality: 94, smartSubsample: true })
    .toBuffer()
}
