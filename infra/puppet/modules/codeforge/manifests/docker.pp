# @summary Installs and enables Docker Engine and Compose on CLIENT1 (Ubuntu 26.04)
class codeforge::docker {
  package { ['ca-certificates', 'curl', 'docker.io', 'docker-compose-v2']:
    ensure => installed,
  }

  service { 'docker':
    ensure  => running,
    enable  => true,
    require => Package['docker.io'],
  }
}
